create table if not exists public.organization_users (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create index if not exists organization_users_organization_id_idx
  on public.organization_users(organization_id);

create index if not exists organization_users_user_id_idx
  on public.organization_users(user_id);

alter table public.organization_users enable row level security;

create or replace function public.is_organization_member(target_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_users ou
    where ou.organization_id = target_organization_id
      and ou.user_id = auth.uid()
  );
$$;

create or replace function public.can_manage_organization_members(target_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_users ou
    where ou.organization_id = target_organization_id
      and ou.user_id = auth.uid()
      and ou.role in ('owner', 'admin')
  );
$$;

create or replace function public.is_organization_owner(target_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_users ou
    where ou.organization_id = target_organization_id
      and ou.user_id = auth.uid()
      and ou.role = 'owner'
  );
$$;

drop policy if exists "Organization members can read their organizations"
on public.organizations;

create policy "Organization members can read their organizations"
on public.organizations
for select
to authenticated
using (public.is_organization_member(id));

drop policy if exists "Organization owners and admins can update organizations"
on public.organizations;

create policy "Organization owners and admins can update organizations"
on public.organizations
for update
to authenticated
using (public.can_manage_organization_members(id))
with check (public.can_manage_organization_members(id));

drop policy if exists "Users can read memberships for their organizations"
on public.organization_users;

create policy "Users can read memberships for their organizations"
on public.organization_users
for select
to authenticated
using (
  user_id = auth.uid()
  or public.is_organization_member(organization_id)
);

drop policy if exists "Organization owners and admins can add members"
on public.organization_users;

create policy "Organization owners and admins can add members"
on public.organization_users
for insert
to authenticated
with check (
  public.can_manage_organization_members(organization_id)
);

drop policy if exists "Organization owners and admins can update members"
on public.organization_users;

create policy "Organization owners and admins can update members"
on public.organization_users
for update
to authenticated
using (
  public.can_manage_organization_members(organization_id)
)
with check (
  public.can_manage_organization_members(organization_id)
);

drop policy if exists "Organization owners can remove members"
on public.organization_users;

create policy "Organization owners can remove members"
on public.organization_users
for delete
to authenticated
using (public.is_organization_owner(organization_id));

create or replace function public.slugify(value text)
returns text
language sql
immutable
as $$
  select trim(both '-' from regexp_replace(lower(coalesce(value, 'organisation')), '[^a-z0-9]+', '-', 'g'));
$$;

create or replace function public.create_organization_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  organization_name text;
  organization_slug text;
  new_organization_id uuid;
begin
  organization_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'organization_name', ''),
    split_part(new.email, '@', 1),
    'Organisation'
  );
  organization_slug := public.slugify(organization_name) || '-' || left(replace(new.id::text, '-', ''), 8);

  insert into public.organizations (name, slug)
  values (organization_name, organization_slug)
  returning id into new_organization_id;

  insert into public.organization_users (organization_id, user_id, role)
  values (new_organization_id, new.id, 'owner');

  return new;
end;
$$;

drop trigger if exists create_organization_on_signup on auth.users;

create trigger create_organization_on_signup
after insert on auth.users
for each row
execute function public.create_organization_for_new_user();

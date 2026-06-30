create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  company_name text not null,
  contact_name text,
  email text,
  phone text,
  industry text,
  status text not null default 'prospect' check (status in ('prospect', 'client', 'perdu')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists companies_organization_id_idx
  on public.companies(organization_id);

create index if not exists companies_status_idx
  on public.companies(status);

alter table public.companies enable row level security;

drop trigger if exists companies_set_updated_at on public.companies;

create trigger companies_set_updated_at
before update on public.companies
for each row
execute function public.set_updated_at();

drop policy if exists "Organization members can read companies"
on public.companies;

create policy "Organization members can read companies"
on public.companies
for select
to authenticated
using (public.is_organization_member(organization_id));

drop policy if exists "Organization members can create companies"
on public.companies;

create policy "Organization members can create companies"
on public.companies
for insert
to authenticated
with check (public.is_organization_member(organization_id));

drop policy if exists "Organization members can update companies"
on public.companies;

create policy "Organization members can update companies"
on public.companies
for update
to authenticated
using (public.is_organization_member(organization_id))
with check (public.is_organization_member(organization_id));

drop policy if exists "Organization members can delete companies"
on public.companies;

create policy "Organization members can delete companies"
on public.companies
for delete
to authenticated
using (public.is_organization_member(organization_id));

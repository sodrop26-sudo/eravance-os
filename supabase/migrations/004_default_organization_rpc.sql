create or replace function public.ensure_default_organization_for_current_user()
returns table (
  organization_id uuid,
  organization_name text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid;
  default_organization_id uuid;
  default_organization_name text := 'ERAVANCE';
  default_organization_slug text;
begin
  current_user_id := auth.uid();

  if current_user_id is null then
    raise exception 'Utilisateur non authentifie.';
  end if;

  select ou.organization_id, o.name
  into default_organization_id, default_organization_name
  from public.organization_users ou
  join public.organizations o on o.id = ou.organization_id
  where ou.user_id = current_user_id
  order by ou.created_at asc
  limit 1;

  if default_organization_id is null then
    default_organization_name := 'ERAVANCE';
    default_organization_slug :=
      public.slugify(default_organization_name)
      || '-'
      || left(replace(current_user_id::text, '-', ''), 12);

    insert into public.organizations (name, slug)
    values (default_organization_name, default_organization_slug)
    on conflict (slug) do update
      set name = excluded.name
    returning id into default_organization_id;

    insert into public.organization_users (organization_id, user_id, role)
    values (default_organization_id, current_user_id, 'owner')
    on conflict (organization_id, user_id) do nothing;
  end if;

  return query
  select default_organization_id, default_organization_name;
end;
$$;

grant execute on function public.ensure_default_organization_for_current_user()
to authenticated;

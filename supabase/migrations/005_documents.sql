create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  storage_path text not null unique,
  mime_type text,
  size_bytes bigint not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists documents_organization_id_idx
  on public.documents(organization_id);

create index if not exists documents_created_at_idx
  on public.documents(created_at);

alter table public.documents enable row level security;

drop policy if exists "Organization members can read documents"
on public.documents;

create policy "Organization members can read documents"
on public.documents
for select
to authenticated
using (public.is_organization_member(organization_id));

drop policy if exists "Organization members can create documents"
on public.documents;

create policy "Organization members can create documents"
on public.documents
for insert
to authenticated
with check (public.is_organization_member(organization_id));

drop policy if exists "Organization members can delete documents"
on public.documents;

create policy "Organization members can delete documents"
on public.documents
for delete
to authenticated
using (public.is_organization_member(organization_id));

drop policy if exists "Organization members can read document files"
on storage.objects;

create policy "Organization members can read document files"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'documents'
  and public.is_organization_member(((storage.foldername(name))[1])::uuid)
);

drop policy if exists "Organization members can upload document files"
on storage.objects;

create policy "Organization members can upload document files"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'documents'
  and public.is_organization_member(((storage.foldername(name))[1])::uuid)
);

drop policy if exists "Organization members can delete document files"
on storage.objects;

create policy "Organization members can delete document files"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'documents'
  and public.is_organization_member(((storage.foldername(name))[1])::uuid)
);

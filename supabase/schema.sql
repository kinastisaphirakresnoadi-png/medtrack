-- Jalankan di Supabase SQL Editor. Aman dijalankan ulang.
create table if not exists public.docs(
  user_id uuid not null references auth.users on delete cascade,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key(user_id,id)
);
alter table public.docs enable row level security;
drop policy if exists "own docs" on public.docs;
create policy "own docs" on public.docs
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
grant select, insert, update, delete on public.docs to authenticated;

insert into storage.buckets(id,name,public)
values('files','files',false)
on conflict (id) do update set public=false;
drop policy if exists "own files" on storage.objects;
create policy "own files" on storage.objects
  for all to authenticated
  using (bucket_id='files' and (storage.foldername(name))[1]=auth.uid()::text)
  with check (bucket_id='files' and (storage.foldername(name))[1]=auth.uid()::text);

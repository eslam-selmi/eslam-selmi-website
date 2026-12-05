-- Trainee inquiries with file uploads: owner-only rows, admin reads/replies, private storage.
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (char_length(subject) between 3 and 200),
  message text not null check (char_length(message) between 10 and 5000),
  status text not null default 'new' check (status in ('new','reviewed','replied')),
  reply text,
  replied_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.inquiry_files (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries(id) on delete cascade,
  path text not null,
  name text not null,
  size bigint not null,
  mime text not null,
  created_at timestamptz not null default now()
);
alter table public.inquiries enable row level security;
alter table public.inquiry_files enable row level security;

-- Rate limit: one inquiry per user per 2 minutes (definer trigger, bypasses RLS).
create or replace function public.inquiries_rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.inquiries where user_id = new.user_id and created_at > now() - interval '2 minutes') then
    raise exception 'rate_limited';
  end if;
  return new;
end $$;
drop trigger if exists inquiries_rate_limit on public.inquiries;
create trigger inquiries_rate_limit before insert on public.inquiries
  for each row execute function public.inquiries_rate_limit();

create policy "inquiries_insert_own" on public.inquiries for insert to authenticated
  with check (auth.uid() = user_id);
create policy "inquiries_select_own" on public.inquiries for select to authenticated
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));
create policy "inquiries_admin_update" on public.inquiries for update to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

create policy "inquiry_files_insert_own" on public.inquiry_files for insert to authenticated
  with check (exists (select 1 from public.inquiries i where i.id = inquiry_id and i.user_id = auth.uid()));
create policy "inquiry_files_select_own" on public.inquiry_files for select to authenticated
  using (exists (select 1 from public.inquiries i where i.id = inquiry_id and (i.user_id = auth.uid() or public.has_role(auth.uid(), 'admin'))));

-- Private bucket, owner-scoped paths, admin read.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('inquiry-files','inquiry-files', false, 10485760,
  array['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.presentationml.presentation','image/jpeg','image/png','application/zip'])
on conflict (id) do nothing;

create policy "inquiry_files_storage_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'inquiry-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "inquiry_files_storage_select" on storage.objects for select to authenticated
  using (bucket_id = 'inquiry-files' and ((storage.foldername(name))[1] = auth.uid()::text or public.has_role(auth.uid(), 'admin')));

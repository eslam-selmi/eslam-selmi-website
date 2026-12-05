-- Security scan fixes (Dec 5, 2026). REVIEW WITH ESLAM BEFORE APPLYING to the live DB.
-- Covers four of the eight Lovable security findings:
--  (1, critical) Homepage lock is UI-only: site_content rows stay readable by anyone.
--  (2) Tool workbooks downloadable while a temporary password has not been reset yet.
--  (6) Blocked trainees can still read their own assignment files.
--  (7+8) Anyone can add unreviewed signup countries, and all custom countries are world-readable.
-- NOTE: applying this file changes live access rules. It does not touch data.

-- (1) Homepage lock: while the lock is on, only the lock row itself stays public.
-- Consequence to confirm with Eslam: while the lock is ON, only admins can read
-- ANY site_content row, so every visitor-facing section that reads site_content
-- goes empty for visitors and trainees, not only the homepage.
drop policy if exists "public view site_content" on public.site_content;
create policy "public view site_content" on public.site_content
  for select to anon, authenticated
  using (
    section_key = 'site.home_lock'
    or not coalesce((
      select (sc.content->>'enabled')::boolean
      from public.site_content sc
      where sc.section_key = 'site.home_lock'
    ), false)
    or public.has_role(auth.uid(), 'admin'::app_role)
  );

-- (2) Tool workbooks: also require that no forced password reset is pending.
drop policy if exists "granted users read tool assets" on storage.objects;
create policy "granted users read tool assets" on storage.objects for select to authenticated using (
  bucket_id = 'tool-assets'
  and not coalesce((select p.force_password_reset from public.profiles p where p.id = auth.uid()), false)
  and (
    (split_part(name,'/',1) = 'app' and exists (select 1 from unnest(public.get_my_tools()) t where public.extra_lock_ok('page.' || t || '_tool')))
    or (split_part(name,'/',1) = any (array['tna','perf','exam']) and public.has_tool_access(split_part(name,'/',1)) and public.extra_lock_ok('page.' || split_part(name,'/',1) || '_tool'))
  )
);

-- (6) Assignment files: a blocked account loses read access to its own submissions.
drop policy if exists "assignment-files trainee read own" on storage.objects;
create policy "assignment-files trainee read own" on storage.objects for select to authenticated
  using (bucket_id = 'assignment-files' and (storage.foldername(name))[2] = auth.uid()::text
    and not coalesce((select p.account_blocked from public.profiles p where p.id = auth.uid()), false)
    and exists (select 1 from public.enrollments e where e.user_id = auth.uid()
      and e.course_id::text = (storage.foldername(name))[1]
      and e.status = 'approved'::enrollment_status and e.blocked = false));

-- (7+8) Custom countries: existing rows stay approved; new public proposals start
-- unreviewed and are hidden from the signup list until an admin approves them.
alter table public.custom_countries add column if not exists approved boolean not null default true;
alter table public.custom_countries alter column approved set default false;

create or replace function public.get_public_custom_countries()
returns table (id uuid, name_ar text, name_en text, dial text, flag text)
language sql security definer set search_path to 'public' as $$
  select c.id, c.name_ar, c.name_en, c.dial, c.flag
  from public.custom_countries c
  where c.approved
  order by c.name_en;
$$;

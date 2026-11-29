-- DRAFT. NOT APPLIED. NOT in supabase/migrations on purpose. Never executed against any database, syntax unchecked (no Postgres available where it was written).
-- Purpose: let every tool (the 3 existing ids tna, perf, exam, plus t1..t42) have its own state, price and access type,
-- be bought one tool at a time (proof upload + admin approval, as courses do today), be gifted directly by an admin,
-- or be redeemed with a per-tool code, including a 100% code that grants access without any payment record.
-- Depends on existing objects: public.tool_access(user_id, tool, granted_at, granted_by), public.profiles.activation_status,
-- public.has_role(), public.extra_lock_ok(), public.payment_methods, public.courses, public.enrollments.
-- UNKNOWN until read live: whether tool_access has a CHECK on tool, its primary key, and its RLS (its CREATE TABLE is not in the repo migrations).

begin;

-- 1. Catalog: one row per tool. Admin sets state, free/paid, price, optional course link.
create table if not exists public.tool_catalog (
  tool text primary key check (tool ~ '^(tna|perf|exam|t([1-9]|[1-3][0-9]|4[0-2]))$'),
  state text not null default 'coming_soon' check (state in ('open','closed','coming_soon')),
  access text not null default 'free' check (access in ('free','paid')),
  price numeric check (price is null or price > 0),
  currency text,
  course_id uuid references public.courses(id) on delete set null, -- optional: active approved enrollment in this course also opens the tool
  updated_at timestamptz not null default now(),
  constraint tool_paid_has_price check (access = 'free' or (price is not null and currency is not null))
);
alter table public.tool_catalog enable row level security;
revoke all on public.tool_catalog from anon, authenticated, public;
grant select on public.tool_catalog to anon, authenticated;
create policy "catalog read" on public.tool_catalog for select using (true);
create policy "catalog admin write" on public.tool_catalog for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
grant insert, update, delete on public.tool_catalog to authenticated; -- RLS above limits this to admins

-- 2. Where a grant came from, so revoking and reporting are accurate.
alter table public.tool_access add column if not exists source text not null default 'admin' check (source in ('admin','order','coupon'));

-- 3. Per-tool orders. Separate from public.payments, which is tied to a course enrollment.
create table if not exists public.tool_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tool text not null references public.tool_catalog(tool),
  list_price numeric not null,
  discount numeric not null default 0,
  final_price numeric not null check (final_price >= 0),
  currency text not null,
  coupon_code text,
  payment_method_id uuid, -- references public.payment_methods(id) in the real file once its table name is confirmed
  proof_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected','revoked')),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by uuid
);
create unique index if not exists tool_orders_one_pending on public.tool_orders (user_id, tool) where status = 'pending';
alter table public.tool_orders enable row level security;
revoke all on public.tool_orders from anon, authenticated, public;
grant select on public.tool_orders to authenticated;
create policy "own orders read" on public.tool_orders for select to authenticated using (user_id = auth.uid());
create policy "admin orders read" on public.tool_orders for select to authenticated using (public.has_role(auth.uid(),'admin'));

-- 4. Per-tool codes. Scoped to one tool, optional expiry and use limit. 100% is allowed and means "free redemption", not a payment.
create table if not exists public.tool_coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  tool text not null references public.tool_catalog(tool),
  percent numeric not null check (percent > 0 and percent <= 100),
  max_uses integer check (max_uses is null or max_uses > 0),
  used_count integer not null default 0,
  expires_at timestamptz,
  active boolean not null default true,
  note text,
  created_at timestamptz not null default now()
);
alter table public.tool_coupons enable row level security;
revoke all on public.tool_coupons from anon, authenticated, public;
create policy "coupons admin" on public.tool_coupons for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
grant select, insert, update, delete on public.tool_coupons to authenticated; -- RLS limits to admins; users validate via the function only
create table if not exists public.tool_coupon_redemptions (
  coupon_id uuid not null references public.tool_coupons(id), user_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid references public.tool_orders(id), redeemed_at timestamptz not null default now(), primary key (coupon_id, user_id)
);
alter table public.tool_coupon_redemptions enable row level security;
revoke all on public.tool_coupon_redemptions from anon, authenticated, public;
create policy "redemptions admin read" on public.tool_coupon_redemptions for select to authenticated using (public.has_role(auth.uid(),'admin'));

-- 5. Access rule (POLICY CHOICE, owner must confirm): account must be active. 'coming_soon' denies everyone. 'closed' means not for sale and not open to new free users,
-- but people who already hold a grant or an approved linked-course enrollment keep access; only admin_revoke_tool removes access. 'open': free tools are open to any active account; paid tools need a grant or an approved linked-course enrollment.
-- Keeps the existing page-lock check. The 3 existing tools with no catalog row behave exactly as today (grant row required).
create or replace function public.has_tool_access(_tool text) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.activation_status = 'active')
    and public.extra_lock_ok('page.' || _tool || '_tool')
    and case
      when not exists (select 1 from public.tool_catalog c where c.tool = _tool) then
        exists (select 1 from public.tool_access a where a.user_id = auth.uid() and a.tool = _tool)
      else exists (select 1 from public.tool_catalog c where c.tool = _tool and c.state in ('open','closed') and (
          (c.access = 'free' and c.state = 'open')
          or exists (select 1 from public.tool_access a where a.user_id = auth.uid() and a.tool = _tool)
          or (c.course_id is not null and exists (select 1 from public.enrollments e where e.user_id = auth.uid() and e.course_id = c.course_id and e.status = 'approved' and not e.blocked))
        ))
    end
$$;

-- 6. Admin: gift or revoke one tool for one account. No payment, no order, no code.
create or replace function public.admin_grant_tool(p_user uuid, p_tool text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null or not public.has_role(auth.uid(),'admin') then raise exception 'Not allowed'; end if;
  if not exists (select 1 from public.tool_catalog where tool = p_tool) then raise exception 'Unknown tool'; end if;
  insert into public.tool_access (user_id, tool, granted_by, source) values (p_user, p_tool, auth.uid(), 'admin') on conflict (user_id, tool) do nothing;
end $$;
create or replace function public.admin_revoke_tool(p_user uuid, p_tool text) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null or not public.has_role(auth.uid(),'admin') then raise exception 'Not allowed'; end if;
  delete from public.tool_access where user_id = p_user and tool = p_tool;
  update public.tool_orders set status = 'revoked', decided_at = now(), decided_by = auth.uid() where user_id = p_user and tool = p_tool and status = 'approved';
end $$;

-- 7. Buyer: preview a code for a tool (no side effects).
create or replace function public.validate_tool_coupon(p_code text, p_tool text) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare c public.tool_coupons; cat public.tool_catalog; d numeric; begin
  if auth.uid() is null then return jsonb_build_object('ok', false, 'error', 'unauthenticated'); end if;
  select * into cat from public.tool_catalog where tool = p_tool and access = 'paid' and state = 'open';
  if not found then return jsonb_build_object('ok', false, 'error', 'not_for_sale'); end if;
  select * into c from public.tool_coupons where code = p_code and active and tool = p_tool;
  if not found then return jsonb_build_object('ok', false, 'error', 'invalid_code'); end if;
  if c.expires_at is not null and c.expires_at <= now() then return jsonb_build_object('ok', false, 'error', 'expired'); end if;
  if c.max_uses is not null and c.used_count >= c.max_uses then return jsonb_build_object('ok', false, 'error', 'exhausted'); end if;
  if exists (select 1 from public.tool_coupon_redemptions r where r.coupon_id = c.id and r.user_id = auth.uid()) then return jsonb_build_object('ok', false, 'error', 'already_used'); end if;
  d := round(cat.price * c.percent / 100.0, 2);
  return jsonb_build_object('ok', true, 'discount', d, 'final_price', greatest(cat.price - d, 0), 'currency', cat.currency);
end $$;

-- 8. Buyer: order one tool. Final price 0 (100% code) grants access at once with an order row marked approved and NO proof and NO payment record.
-- Any other final price creates a pending order that needs proof and admin approval.
create or replace function public.order_tool(p_tool text, p_code text default null, p_method uuid default null, p_proof text default null) returns text
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); cat public.tool_catalog; c public.tool_coupons; d numeric := 0; fin numeric; oid uuid;
begin
  if uid is null then raise exception 'Not signed in'; end if;
  if not exists (select 1 from public.profiles p where p.id = uid and p.activation_status = 'active') then raise exception 'Account not active'; end if;
  select * into cat from public.tool_catalog where tool = p_tool and access = 'paid' and state = 'open';
  if not found then raise exception 'Tool not for sale'; end if;
  if exists (select 1 from public.tool_access a where a.user_id = uid and a.tool = p_tool) then return 'has_access'; end if;
  if p_code is not null and p_code <> '' then
    select * into c from public.tool_coupons where code = p_code and active and tool = p_tool for update;
    if not found or (c.expires_at is not null and c.expires_at <= now()) or (c.max_uses is not null and c.used_count >= c.max_uses)
       or exists (select 1 from public.tool_coupon_redemptions r where r.coupon_id = c.id and r.user_id = uid) then raise exception 'Invalid code'; end if;
    d := round(cat.price * c.percent / 100.0, 2);
  end if;
  fin := greatest(cat.price - d, 0);
  if fin > 0 and (p_proof is null or p_proof = '') then raise exception 'Payment proof required'; end if;
  insert into public.tool_orders (user_id, tool, list_price, discount, final_price, currency, coupon_code, payment_method_id, proof_url, status, decided_at)
  values (uid, p_tool, cat.price, d, fin, cat.currency, nullif(p_code,''), case when fin > 0 then p_method end, case when fin > 0 then p_proof end, case when fin = 0 then 'approved' else 'pending' end, case when fin = 0 then now() end)
  returning id into oid;
  if c.id is not null then
    insert into public.tool_coupon_redemptions (coupon_id, user_id, order_id) values (c.id, uid, oid);
    update public.tool_coupons set used_count = used_count + 1 where id = c.id;
  end if;
  if fin = 0 then
    insert into public.tool_access (user_id, tool, source) values (uid, p_tool, 'coupon') on conflict (user_id, tool) do nothing;
    return 'granted';
  end if;
  return 'pending';
end $$;

-- 9. Admin: approve or reject a pending paid order. Approval creates the grant.
create or replace function public.review_tool_order(p_id uuid, p_approve boolean) returns text
language plpgsql security definer set search_path to 'public' as $$
declare o public.tool_orders; begin
  if auth.uid() is null or not public.has_role(auth.uid(),'admin') then raise exception 'Not allowed'; end if;
  select * into o from public.tool_orders where id = p_id and status = 'pending' for update;
  if not found then return 'not_pending'; end if;
  update public.tool_orders set status = case when p_approve then 'approved' else 'rejected' end, decided_at = now(), decided_by = auth.uid() where id = p_id;
  if p_approve then insert into public.tool_access (user_id, tool, granted_by, source) values (o.user_id, o.tool, auth.uid(), 'order') on conflict (user_id, tool) do nothing; end if;
  return case when p_approve then 'approved' else 'rejected' end;
end $$;

revoke all on function public.admin_grant_tool(uuid,text), public.admin_revoke_tool(uuid,text), public.validate_tool_coupon(text,text), public.order_tool(text,text,uuid,text), public.review_tool_order(uuid,boolean) from public, anon;
grant execute on function public.admin_grant_tool(uuid,text), public.admin_revoke_tool(uuid,text), public.validate_tool_coupon(text,text), public.order_tool(text,text,uuid,text), public.review_tool_order(uuid,boolean) to authenticated;

-- Existing request_tool_access / tool_access_requests CHECK (tna,perf,exam) and the tool-assets storage policy list are NOT changed here; widen them in the real migration once the catalog model is approved.
commit;

-- ROLLBACK (only if nothing depends on the new tables): drop functions admin_grant_tool, admin_revoke_tool, validate_tool_coupon, order_tool, review_tool_order;
-- drop tables tool_coupon_redemptions, tool_coupons, tool_orders, tool_catalog; alter table tool_access drop column source;
-- restore has_tool_access from migration 20261126092000_tool_access_requires_page_lock.sql. After real orders exist, rollback loses order and code history, so export them first.

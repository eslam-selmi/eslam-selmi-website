-- APPLIED to the live DB on Dec 5 2026 ~20:11 via the Cloud SQL editor (Eslam approved 20:05). Five new tables, nothing existing changed.
-- Approved scope (Eslam, Dec 5 2026 ~20:05): quiz_games, quiz_questions, quiz_sessions, quiz_players, quiz_answers + RLS + server functions.

create table public.quiz_games (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.quiz_games(id) on delete cascade,
  position int not null,
  type text not null check (type in ('single','multi','tf','text','order','poll')),
  body jsonb not null,            -- public part: text, options, imageUrl, seconds, points
  answer jsonb not null default '{}'::jsonb,  -- secret part: correct / accepted. Never readable by players.
  created_at timestamptz not null default now()
);
create table public.quiz_sessions (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.quiz_games(id) on delete cascade,
  host_id uuid not null references auth.users(id) on delete cascade,
  code text not null unique check (code ~ '^[0-9]{6}$'),
  phase text not null default 'lobby' check (phase in ('lobby','question','reveal','final')),
  q_index int not null default 0,
  started_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.quiz_players (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.quiz_sessions(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 24),
  token_hash text not null,        -- hash of a secret the phone keeps; proves "this is me" without accounts
  score int not null default 0,
  streak int not null default 0,
  joined_at timestamptz not null default now()
);
create table public.quiz_answers (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.quiz_sessions(id) on delete cascade,
  player_id uuid not null references public.quiz_players(id) on delete cascade,
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  value jsonb not null,
  correct boolean,
  points int not null default 0,
  ms int not null,
  created_at timestamptz not null default now(),
  unique (player_id, question_id)
);
create index on public.quiz_questions (game_id, position);
create index on public.quiz_players (session_id);
create index on public.quiz_answers (session_id, question_id);

alter table public.quiz_games enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_sessions enable row level security;
alter table public.quiz_players enable row level security;
alter table public.quiz_answers enable row level security;

-- Builder data: administrators only. Players never read these tables (they get questions through functions).
create policy quiz_games_admin on public.quiz_games for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy quiz_questions_admin on public.quiz_questions for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
-- Session state is not secret (phase, question number, start time): anyone may read it, only the admin host changes it.
create policy quiz_sessions_read on public.quiz_sessions for select to anon, authenticated using (true);
create policy quiz_sessions_admin_write on public.quiz_sessions for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
-- Leaderboard data (name, score): readable by everyone in the room; changed only by the functions below. token_hash is not exposed (column privilege revoked).
create policy quiz_players_read on public.quiz_players for select to anon, authenticated using (true);
revoke select on public.quiz_players from anon, authenticated;
grant select (id, session_id, name, score, streak, joined_at) on public.quiz_players to anon, authenticated;
-- Answers: admin read only. Players write through quiz_submit only.
create policy quiz_answers_admin_read on public.quiz_answers for select to authenticated using (public.has_role(auth.uid(),'admin'));


create or replace function public.quiz_norm(t text) returns text language sql immutable set search_path = public as $$
  select lower(btrim(regexp_replace(translate(coalesce(t,''), 'أإآىة', 'ااايه'), '[\u064B-\u0652\u0640\s]+', ' ', 'g')))
$$;

create or replace function public.quiz_session_touch() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.phase = 'question' and (tg_op = 'INSERT' or new.phase is distinct from old.phase or new.q_index is distinct from old.q_index) then
    new.started_at := now();
  end if;
  return new;
end $$;
create trigger quiz_session_touch before insert or update on public.quiz_sessions for each row execute function public.quiz_session_touch();

create or replace function public.quiz_join(p_code text, p_name text) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.quiz_sessions; tok text; pid uuid;
begin
  select * into s from public.quiz_sessions where code = p_code;
  if s.id is null or s.phase = 'final' then raise exception 'session_not_open'; end if;
  if char_length(btrim(coalesce(p_name,''))) not between 1 and 24 then raise exception 'bad_name'; end if;
  tok := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into public.quiz_players (session_id, name, token_hash)
    values (s.id, btrim(p_name), encode(sha256(convert_to(tok, 'utf8')), 'hex')) returning id into pid;
  return jsonb_build_object('player_id', pid, 'token', tok, 'session_id', s.id);
end $$;

create or replace function public.quiz_current_question(p_session uuid) returns jsonb language plpgsql security definer stable set search_path = public as $$
declare s public.quiz_sessions; q public.quiz_questions;
begin
  select * into s from public.quiz_sessions where id = p_session;
  if s.id is null or s.phase not in ('question','reveal') then return null; end if;
  select * into q from public.quiz_questions where game_id = s.game_id order by position offset s.q_index limit 1;
  if q.id is null then return null; end if;
  return jsonb_build_object('id', q.id, 'type', q.type, 'body', q.body);
end $$;

create or replace function public.quiz_submit(p_session uuid, p_player uuid, p_token text, p_value jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.quiz_sessions; pl public.quiz_players; q public.quiz_questions;
  ms int; secs int; pts int; ok boolean; base int; bonus int; norm_val text; a_ok boolean;
begin
  select * into pl from public.quiz_players where id = p_player and session_id = p_session
    and token_hash = encode(sha256(convert_to(coalesce(p_token,''), 'utf8')), 'hex');
  if pl.id is null then raise exception 'bad_player'; end if;
  select * into s from public.quiz_sessions where id = p_session;
  if s.phase <> 'question' then raise exception 'not_open'; end if;
  select * into q from public.quiz_questions where game_id = s.game_id order by position offset s.q_index limit 1;
  secs := coalesce((q.body->>'seconds')::int, 20);
  ms := greatest(0, (extract(epoch from (now() - s.started_at)) * 1000)::int);
  if ms > secs * 1000 + 1500 then raise exception 'too_late'; end if;
  if exists (select 1 from public.quiz_answers where player_id = p_player and question_id = q.id) then raise exception 'already_answered'; end if;
  if q.type = 'poll' then ok := null;
  elsif q.type in ('single','multi','tf') then
    ok := (select coalesce(jsonb_agg(x order by x::int), '[]'::jsonb) from jsonb_array_elements(p_value) x)
        = (select coalesce(jsonb_agg(x order by x::int), '[]'::jsonb) from jsonb_array_elements(q.answer->'correct') x);
  elsif q.type = 'order' then ok := p_value = q.answer->'order';
  else
    norm_val := public.quiz_norm(p_value #>> '{}');
    ok := norm_val <> '' and exists (select 1 from jsonb_array_elements_text(q.answer->'accepted') a where public.quiz_norm(a) = norm_val);
  end if;
  pts := 0;
  if ok then
    base := round(coalesce((q.body->>'points')::int, 1000) * (0.5 + 0.5 * greatest(0, 1 - ms::numeric / (secs * 1000))));
    bonus := case when pl.streak >= 2 then least(pl.streak - 1, 5) * 20 else 0 end;
    pts := base + bonus;
  end if;
  insert into public.quiz_answers (session_id, player_id, question_id, value, correct, points, ms) values (p_session, p_player, q.id, p_value, ok, pts, ms);
  update public.quiz_players set score = score + pts,
    streak = case when ok then streak + 1 when q.type = 'poll' then streak else 0 end where id = p_player;
  return jsonb_build_object('correct', ok, 'points', pts, 'ms', ms);
end $$;

create or replace function public.quiz_reveal_answer(p_session uuid) returns jsonb language plpgsql security definer stable set search_path = public as $$
declare s public.quiz_sessions; q public.quiz_questions;
begin
  select * into s from public.quiz_sessions where id = p_session;
  if s.id is null or s.phase not in ('reveal','final') then return null; end if;
  select * into q from public.quiz_questions where game_id = s.game_id order by position offset s.q_index limit 1;
  return q.answer;
end $$;

revoke all on function public.quiz_join(text,text), public.quiz_current_question(uuid), public.quiz_submit(uuid,uuid,text,jsonb), public.quiz_reveal_answer(uuid) from public;
grant execute on function public.quiz_join(text,text), public.quiz_current_question(uuid), public.quiz_submit(uuid,uuid,text,jsonb), public.quiz_reveal_answer(uuid) to anon, authenticated;

alter publication supabase_realtime add table public.quiz_sessions, public.quiz_players;

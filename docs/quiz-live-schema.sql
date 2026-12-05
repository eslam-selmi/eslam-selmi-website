-- DRAFT for the quiz tool (NOT applied yet). Five new tables, nothing existing is changed.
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

-- Server functions (SECURITY DEFINER, fixed search_path). TODO before applying: quiz_join, quiz_current_question,
-- quiz_submit (scores on the server: correct check, speed bonus, streak, updates quiz_players.score), quiz_reveal_answer
-- (returns the correct answer only when phase is reveal/final). Realtime: add quiz_sessions and quiz_players to supabase_realtime.

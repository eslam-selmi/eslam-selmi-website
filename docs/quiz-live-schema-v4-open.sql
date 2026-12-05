-- v4: anyone can host (no login). Host controls go through token functions; tables locked for anon.
alter table public.quiz_games alter column owner_id drop not null;
alter table public.quiz_sessions alter column host_id drop not null;
alter table public.quiz_sessions add column if not exists host_token_hash text;

drop policy if exists quiz_sessions_read on public.quiz_sessions;
drop policy if exists quiz_players_read on public.quiz_players;
revoke all on public.quiz_games, public.quiz_questions, public.quiz_sessions, public.quiz_players, public.quiz_answers from anon;
revoke select on public.quiz_players from authenticated;
alter publication supabase_realtime drop table public.quiz_sessions, public.quiz_players;
drop function if exists public.quiz_kick(uuid);

create or replace function public.quiz_open() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_visible from public.site_content where section_key = 'games.quiz' limit 1), true)
$$;

create or replace function public.quiz_host_session(p_code text, p_token text) returns public.quiz_sessions language plpgsql stable security definer set search_path = public as $$
declare s public.quiz_sessions;
begin
  select * into s from public.quiz_sessions where code = p_code and host_token_hash is not null
    and host_token_hash = encode(sha256(convert_to(coalesce(p_token,''), 'utf8')), 'hex');
  if s.id is null then raise exception 'forbidden'; end if;
  return s;
end $$;

create or replace function public.quiz_host_create(p_game jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare gid uuid; tok text; cd text; n int; q jsonb; i int := 0; sid uuid; tries int := 0;
begin
  if not public.quiz_open() then raise exception 'quiz_closed'; end if;
  if jsonb_typeof(p_game->'questions') is distinct from 'array' then raise exception 'bad_game'; end if;
  n := jsonb_array_length(p_game->'questions');
  if n < 1 or n > 40 or length(p_game::text) > 300000 then raise exception 'bad_game'; end if;
  if char_length(btrim(coalesce(p_game->>'title',''))) not between 1 and 200 then raise exception 'bad_game'; end if;
  if (select count(*) from public.quiz_sessions where created_at > now() - interval '1 hour') >= 300 then raise exception 'busy'; end if;
  delete from public.quiz_games where created_at < now() - interval '3 days';
  insert into public.quiz_games (owner_id, title) values (null, btrim(p_game->>'title')) returning id into gid;
  for q in select * from jsonb_array_elements(p_game->'questions') loop
    if jsonb_typeof(q->'body') is distinct from 'object' then raise exception 'bad_game'; end if;
    insert into public.quiz_questions (game_id, position, type, body, answer)
      values (gid, i, q->>'type', q->'body', coalesce(q->'answer', '{}'::jsonb));
    i := i + 1;
  end loop;
  tok := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  loop
    cd := lpad((floor(random() * 900000) + 100000)::int::text, 6, '0');
    begin
      insert into public.quiz_sessions (game_id, host_id, code, host_token_hash)
        values (gid, null, cd, encode(sha256(convert_to(tok, 'utf8')), 'hex')) returning id into sid;
      exit;
    exception when unique_violation then
      tries := tries + 1;
      if tries > 8 then raise exception 'code_failed'; end if;
    end;
  end loop;
  return jsonb_build_object('code', cd, 'host_token', tok);
end $$;

create or replace function public.quiz_host_set(p_code text, p_token text, p_patch jsonb) returns void language plpgsql security definer set search_path = public as $$
declare s public.quiz_sessions;
begin
  s := public.quiz_host_session(p_code, p_token);
  update public.quiz_sessions set
    phase = case when p_patch ? 'phase' then p_patch->>'phase' else phase end,
    q_index = case when p_patch ? 'q_index' then (p_patch->>'q_index')::int else q_index end,
    paused_at = case when p_patch ? 'paused_at' then nullif(p_patch->>'paused_at','')::timestamptz else paused_at end,
    join_locked = case when p_patch ? 'join_locked' then (p_patch->>'join_locked')::boolean else join_locked end,
    started_at = case when p_patch ? 'started_at' then (p_patch->>'started_at')::timestamptz else started_at end
  where id = s.id;
end $$;

create or replace function public.quiz_host_kick(p_code text, p_token text, p_player uuid) returns void language plpgsql security definer set search_path = public as $$
declare s public.quiz_sessions;
begin
  s := public.quiz_host_session(p_code, p_token);
  delete from public.quiz_players where id = p_player and session_id = s.id;
end $$;

create or replace function public.quiz_host_state(p_code text, p_token text, p_with_q boolean default false) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare s public.quiz_sessions;
begin
  s := public.quiz_host_session(p_code, p_token);
  return jsonb_build_object(
    'session', jsonb_build_object('id', s.id, 'game_id', s.game_id, 'phase', s.phase, 'q_index', s.q_index, 'started_at', s.started_at, 'paused_at', s.paused_at, 'join_locked', s.join_locked),
    'players', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'score', score, 'streak', streak, 'joined_at', joined_at) order by joined_at) from public.quiz_players where session_id = s.id), '[]'::jsonb),
    'answers', coalesce((select jsonb_agg(jsonb_build_object('player_id', player_id, 'question_id', question_id, 'value', value, 'correct', correct, 'points', points, 'ms', ms)) from public.quiz_answers where session_id = s.id), '[]'::jsonb),
    'questions', case when p_with_q then coalesce((select jsonb_agg(jsonb_build_object('id', id, 'type', type, 'body', body, 'answer', answer, 'position', position) order by position) from public.quiz_questions where game_id = s.game_id), '[]'::jsonb) else null end
  );
end $$;

create or replace function public.quiz_get_session(p_code text) returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', id, 'game_id', game_id, 'phase', phase, 'q_index', q_index, 'started_at', started_at, 'paused_at', paused_at, 'join_locked', join_locked)
  from public.quiz_sessions where code = p_code
$$;

create or replace function public.quiz_leaderboard(p_code text) returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'score', p.score, 'streak', p.streak, 'joined_at', p.joined_at) order by p.joined_at), '[]'::jsonb)
  from public.quiz_players p join public.quiz_sessions s on s.id = p.session_id where s.code = p_code
$$;

create or replace function public.quiz_join(p_code text, p_name text) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.quiz_sessions; tok text; pid uuid;
begin
  select * into s from public.quiz_sessions where code = p_code;
  if s.id is null or s.phase = 'final' then raise exception 'session_not_open'; end if;
  if s.join_locked then raise exception 'join_locked'; end if;
  if char_length(btrim(coalesce(p_name,''))) not between 1 and 24 then raise exception 'bad_name'; end if;
  if (select count(*) from public.quiz_players where session_id = s.id) >= 300 then raise exception 'room_full'; end if;
  tok := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into public.quiz_players (session_id, name, token_hash)
    values (s.id, btrim(p_name), encode(sha256(convert_to(tok, 'utf8')), 'hex')) returning id into pid;
  return jsonb_build_object('player_id', pid, 'token', tok, 'session_id', s.id);
end $$;

revoke all on function public.quiz_open(), public.quiz_host_session(text,text), public.quiz_host_create(jsonb), public.quiz_host_set(text,text,jsonb), public.quiz_host_kick(text,text,uuid), public.quiz_host_state(text,text,boolean), public.quiz_get_session(text), public.quiz_leaderboard(text) from public;
grant execute on function public.quiz_open(), public.quiz_host_create(jsonb), public.quiz_host_set(text,text,jsonb), public.quiz_host_kick(text,text,uuid), public.quiz_host_state(text,text,boolean), public.quiz_get_session(text), public.quiz_leaderboard(text) to anon, authenticated;

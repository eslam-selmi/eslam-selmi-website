-- v2 additions (Eslam approved 20:16: pause state + join lock columns on quiz_sessions only, plus function updates)
alter table public.quiz_sessions add column if not exists paused_at timestamptz, add column if not exists join_locked boolean not null default false;
create or replace function public.quiz_join(p_code text, p_name text) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.quiz_sessions; tok text; pid uuid;
begin
  select * into s from public.quiz_sessions where code = p_code;
  if s.id is null or s.phase = 'final' then raise exception 'session_not_open'; end if;
  if s.join_locked then raise exception 'join_locked'; end if;
  if char_length(btrim(coalesce(p_name,''))) not between 1 and 24 then raise exception 'bad_name'; end if;
  tok := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into public.quiz_players (session_id, name, token_hash)
    values (s.id, btrim(p_name), encode(sha256(convert_to(tok, 'utf8')), 'hex')) returning id into pid;
  return jsonb_build_object('player_id', pid, 'token', tok, 'session_id', s.id);
end $$;
create or replace function public.quiz_submit(p_session uuid, p_player uuid, p_token text, p_value jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.quiz_sessions; pl public.quiz_players; q public.quiz_questions;
  ms int; secs int; pts int; ok boolean; base int; bonus int; norm_val text; a_ok boolean;
begin
  select * into pl from public.quiz_players where id = p_player and session_id = p_session
    and token_hash = encode(sha256(convert_to(coalesce(p_token,''), 'utf8')), 'hex');
  if pl.id is null then raise exception 'bad_player'; end if;
  select * into s from public.quiz_sessions where id = p_session;
  if s.phase <> 'question' or s.paused_at is not null then raise exception 'not_open'; end if;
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

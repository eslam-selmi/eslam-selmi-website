-- v5: leaderboard also returns each player's points per question position (public scores only)
create or replace function public.quiz_leaderboard(p_code text) returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'score', p.score, 'streak', p.streak, 'joined_at', p.joined_at,
    'by_pos', (select coalesce(jsonb_object_agg(q.position::text, a.points), '{}'::jsonb) from public.quiz_answers a join public.quiz_questions q on q.id = a.question_id where a.player_id = p.id)
  ) order by p.joined_at), '[]'::jsonb)
  from public.quiz_players p join public.quiz_sessions s on s.id = p.session_id where s.code = p_code
$$;

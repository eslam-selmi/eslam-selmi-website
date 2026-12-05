create or replace function public.quiz_kick(p_player uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'forbidden'; end if;
  delete from public.quiz_players where id = p_player;
end $$;
revoke all on function public.quiz_kick(uuid) from public;
grant execute on function public.quiz_kick(uuid) to authenticated;

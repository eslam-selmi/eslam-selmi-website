CREATE OR REPLACE FUNCTION public.has_tool_access(_tool text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (
    select 1 from public.tool_access a
    join public.profiles p on p.id = a.user_id
    where a.user_id = auth.uid() and a.tool = _tool and p.activation_status = 'active'
      and p.force_password_reset = false
  ) and public.extra_lock_ok('page.' || _tool || '_tool')
$function$;

DROP POLICY IF EXISTS "read own custom countries" ON public.custom_countries;
CREATE OR REPLACE FUNCTION public.homepage_locked()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  select exists (
    select 1 from public.site_content
    where section_key in ('site.maintenance','site.home_lock')
      and coalesce((content->>'enabled')::boolean, false) = true
  )
$$;
GRANT EXECUTE ON FUNCTION public.homepage_locked() TO anon, authenticated, service_role;

ALTER POLICY "public visible site content" ON public.site_content
  USING ((is_visible OR section_key = 'site.maintenance')
    AND (section_key NOT LIKE 'home.%' OR section_key = 'home.text_overrides' OR NOT public.homepage_locked()));

ALTER POLICY "authenticated visible site content" ON public.site_content
  USING ((is_visible OR section_key = 'site.maintenance')
    AND (section_key NOT LIKE 'home.%' OR section_key = 'home.text_overrides' OR NOT public.homepage_locked() OR public.has_role(auth.uid(), 'admin'::app_role)));
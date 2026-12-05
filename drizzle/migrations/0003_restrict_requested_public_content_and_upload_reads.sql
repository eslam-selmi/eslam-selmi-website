-- True while the maintenance screen or the homepage sign-in lock is on.
-- SECURITY DEFINER so the policies below can ask without recursing into site_content RLS.
CREATE OR REPLACE FUNCTION public.homepage_locked()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ select exists ( select 1 from public.site_content where section_key in ('site.maintenance','site.home_lock') and coalesce((content->>'enabled')::boolean, false) = true ) $$;

DROP POLICY IF EXISTS "public view site_content" ON public.site_content;
-- Homepage (home.*) rows are readable only while the homepage lock is off; home.text_overrides stays public for the lock screen itself.
CREATE POLICY "public visible site content" ON public.site_content FOR SELECT TO anon USING ((is_visible OR section_key = 'site.maintenance') AND (section_key NOT LIKE 'home.%' OR section_key = 'home.text_overrides' OR NOT public.homepage_locked()));
CREATE POLICY "authenticated visible site content" ON public.site_content FOR SELECT TO authenticated USING ((is_visible OR section_key = 'site.maintenance') AND (section_key NOT LIKE 'home.%' OR section_key = 'home.text_overrides' OR NOT public.homepage_locked() OR public.has_role(auth.uid(), 'admin'::app_role)));

CREATE FUNCTION public.get_public_site_visibility()
RETURNS TABLE(section_key text, is_visible boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT s.section_key, s.is_visible FROM public.site_content s $$;
REVOKE ALL ON FUNCTION public.get_public_site_visibility() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_site_visibility() TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "public view additions" ON public.latest_additions;
CREATE POLICY "public visible additions" ON public.latest_additions FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.site_content s WHERE s.section_key = 'home.latest_additions' AND s.is_visible));
ALTER POLICY "admin manage additions" ON public.latest_additions TO authenticated;
DROP POLICY IF EXISTS "public view additions settings" ON public.latest_additions_settings;
CREATE POLICY "public visible additions settings" ON public.latest_additions_settings FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.site_content s WHERE s.section_key = 'home.latest_additions' AND s.is_visible));
ALTER POLICY "admin manage additions settings" ON public.latest_additions_settings TO authenticated;

DROP POLICY IF EXISTS "Anyone can read custom countries" ON public.custom_countries;
CREATE POLICY "read own custom countries" ON public.custom_countries FOR SELECT TO authenticated USING (created_by = (SELECT auth.uid()));
REVOKE SELECT ON public.custom_countries FROM anon;
-- Existing rows stay approved; new visitor proposals start unreviewed and hidden.
ALTER TABLE public.custom_countries ADD COLUMN IF NOT EXISTS approved boolean NOT NULL DEFAULT true;
ALTER TABLE public.custom_countries ALTER COLUMN approved SET DEFAULT false;

CREATE OR REPLACE FUNCTION public.get_public_custom_countries()
RETURNS TABLE(id uuid, name_ar text, name_en text, dial text, flag text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT c.id, c.name_ar, c.name_en, c.dial, c.flag FROM public.custom_countries c WHERE c.approved ORDER BY c.name_en $$;
REVOKE ALL ON FUNCTION public.get_public_custom_countries() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_custom_countries() TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "public read public-uploads" ON storage.objects;
CREATE POLICY "owners and admins read public-uploads" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'public-uploads' AND (owner_id = (SELECT auth.uid()::text) OR public.has_role((SELECT auth.uid()), 'admin')));
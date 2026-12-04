CREATE OR REPLACE FUNCTION public.password_reset_cleared()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND force_password_reset);
$$;
REVOKE ALL ON FUNCTION public.password_reset_cleared() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.password_reset_cleared() TO authenticated;
DROP POLICY IF EXISTS "require password reset cleared" ON public.enrollments;
CREATE POLICY "require password reset cleared" ON public.enrollments
  AS RESTRICTIVE FOR SELECT TO authenticated
  USING (public.password_reset_cleared());
CREATE POLICY "no self edits pending password reset" ON public.profiles AS RESTRICTIVE FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role) OR auth.uid() <> id OR NOT force_password_reset)
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role) OR auth.uid() <> id OR NOT force_password_reset);
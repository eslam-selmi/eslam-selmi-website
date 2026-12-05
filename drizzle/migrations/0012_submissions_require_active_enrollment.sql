DROP POLICY IF EXISTS "trainee view own submissions" ON public.assignment_submissions;
CREATE POLICY "trainee view own submissions" ON public.assignment_submissions FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role) OR (auth.uid() = user_id AND EXISTS (
  SELECT 1 FROM public.assignments a JOIN public.enrollments e ON e.course_id = a.course_id
  WHERE a.id = assignment_submissions.assignment_id AND e.user_id = auth.uid()
    AND e.status = 'approved'::enrollment_status AND e.blocked = false)));
DROP POLICY IF EXISTS "trainee update own submission ungraded" ON public.assignment_submissions;
CREATE POLICY "trainee update own submission ungraded" ON public.assignment_submissions FOR UPDATE TO authenticated
USING (auth.uid() = user_id AND graded_at IS NULL AND EXISTS (
  SELECT 1 FROM public.assignments a JOIN public.enrollments e ON e.course_id = a.course_id
  WHERE a.id = assignment_submissions.assignment_id AND e.user_id = auth.uid()
    AND e.status = 'approved'::enrollment_status AND e.blocked = false))
WITH CHECK (auth.uid() = user_id AND score IS NULL AND graded_at IS NULL AND feedback IS NULL);
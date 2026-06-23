
DROP POLICY "Anyone can insert reports" ON public.symptom_reports;
CREATE POLICY "Users can insert own reports" ON public.symptom_reports
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

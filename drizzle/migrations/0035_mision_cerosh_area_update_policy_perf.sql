DROP POLICY "Area members update mision cerosh reports" ON public.mision_cerosh_reports;
CREATE POLICY "Area members update mision cerosh reports"
ON public.mision_cerosh_reports FOR UPDATE TO authenticated
USING (area_id IN (SELECT m.area_id FROM public.memberships m WHERE m.user_id = (SELECT auth.uid())))
WITH CHECK (area_id IN (SELECT m.area_id FROM public.memberships m WHERE m.user_id = (SELECT auth.uid())));
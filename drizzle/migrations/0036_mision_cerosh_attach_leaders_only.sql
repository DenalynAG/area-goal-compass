DROP POLICY "Authenticated upload mision cerosh evidence" ON storage.objects;

DROP POLICY "Area members update mision cerosh reports" ON public.mision_cerosh_reports;
CREATE POLICY "Area leaders update mision cerosh reports"
ON public.mision_cerosh_reports FOR UPDATE TO authenticated
USING (
  area_id IN (SELECT m.area_id FROM public.memberships m WHERE m.user_id = (SELECT auth.uid()))
  AND (SELECT public.has_role((SELECT auth.uid()), 'admin_area')
        OR public.has_role((SELECT auth.uid()), 'gestor_area')
        OR public.has_role((SELECT auth.uid()), 'lider_subarea'))
)
WITH CHECK (
  area_id IN (SELECT m.area_id FROM public.memberships m WHERE m.user_id = (SELECT auth.uid()))
  AND (SELECT public.has_role((SELECT auth.uid()), 'admin_area')
        OR public.has_role((SELECT auth.uid()), 'gestor_area')
        OR public.has_role((SELECT auth.uid()), 'lider_subarea'))
);
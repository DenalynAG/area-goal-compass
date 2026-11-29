DROP POLICY IF EXISTS "Leaders view own vacancy requests" ON public.recruitment_vacancies;
CREATE POLICY "Leaders view own or area vacancy requests" ON public.recruitment_vacancies FOR SELECT TO authenticated
USING (created_by = (select auth.uid()) OR area_id IN (select m.area_id from public.memberships m where m.user_id = (select auth.uid())));
DROP POLICY IF EXISTS "Leaders request vacancies" ON public.recruitment_vacancies;
CREATE POLICY "Leaders request vacancies" ON public.recruitment_vacancies FOR INSERT TO authenticated
WITH CHECK (created_by = (select auth.uid()) AND approval_status = 'pendiente'
  AND (public.has_role((select auth.uid()), 'admin_area') OR public.has_role((select auth.uid()), 'gestor_area') OR public.has_role((select auth.uid()), 'lider_subarea'))
  AND area_id IN (select m.area_id from public.memberships m where m.user_id = (select auth.uid())));
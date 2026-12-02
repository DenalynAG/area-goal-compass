ALTER POLICY "Super Admin and HR can add exclusions" ON public.objective_owner_exclusions
  WITH CHECK ((select public.has_role((select auth.uid()), 'super_admin')) OR (select public.is_hr((select auth.uid()))));
ALTER POLICY "Super Admin and HR can remove exclusions" ON public.objective_owner_exclusions
  USING ((select public.has_role((select auth.uid()), 'super_admin')) OR (select public.is_hr((select auth.uid()))));
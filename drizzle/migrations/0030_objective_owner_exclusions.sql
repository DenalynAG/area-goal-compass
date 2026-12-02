CREATE TABLE public.objective_owner_exclusions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.objective_owner_exclusions TO authenticated;
GRANT ALL ON public.objective_owner_exclusions TO service_role;
ALTER TABLE public.objective_owner_exclusions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can view exclusions" ON public.objective_owner_exclusions
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Super Admin and HR can add exclusions" ON public.objective_owner_exclusions
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'super_admin') OR public.is_hr(auth.uid()));
CREATE POLICY "Super Admin and HR can remove exclusions" ON public.objective_owner_exclusions
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'super_admin') OR public.is_hr(auth.uid()));
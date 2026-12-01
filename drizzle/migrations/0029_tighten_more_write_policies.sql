ALTER TABLE public.access_status_history ALTER COLUMN changed_by SET DEFAULT auth.uid();
ALTER TABLE public.assessment_candidates ALTER COLUMN created_by SET DEFAULT auth.uid();
ALTER TABLE public.it_asset_inventory ALTER COLUMN created_by SET DEFAULT auth.uid();
ALTER TABLE public.recurring_providers ALTER COLUMN created_by SET DEFAULT auth.uid();
ALTER TABLE public.hotel_zones ALTER COLUMN created_by SET DEFAULT auth.uid();

DROP POLICY IF EXISTS "Authenticated can update zones" ON public.hotel_zones;
CREATE POLICY "Authorized can update zones" ON public.hotel_zones FOR UPDATE TO authenticated
USING (created_by = auth.uid() OR public.has_role(auth.uid(),'super_admin') OR public.has_role(auth.uid(),'admin_area') OR public.is_seguridad_fisica(auth.uid()))
WITH CHECK (created_by = auth.uid() OR public.has_role(auth.uid(),'super_admin') OR public.has_role(auth.uid(),'admin_area') OR public.is_seguridad_fisica(auth.uid()));

DROP POLICY IF EXISTS "Authenticated can insert access status history" ON public.access_status_history;
CREATE POLICY "Users insert own access status history" ON public.access_status_history FOR INSERT TO authenticated
WITH CHECK (changed_by = auth.uid());

DROP POLICY IF EXISTS "Authenticated can insert it asset inventory" ON public.it_asset_inventory;
CREATE POLICY "Users insert own it asset inventory" ON public.it_asset_inventory FOR INSERT TO authenticated
WITH CHECK (created_by = auth.uid());

DROP POLICY IF EXISTS "Authenticated can insert recurring providers" ON public.recurring_providers;
CREATE POLICY "Users insert own recurring providers" ON public.recurring_providers FOR INSERT TO authenticated
WITH CHECK (created_by = auth.uid());

DROP POLICY IF EXISTS "Authenticated can insert candidates" ON public.assessment_candidates;
CREATE POLICY "Users insert own candidates" ON public.assessment_candidates FOR INSERT TO authenticated
WITH CHECK (created_by = auth.uid());
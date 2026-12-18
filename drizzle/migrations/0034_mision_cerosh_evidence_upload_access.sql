CREATE POLICY "Authenticated upload mision cerosh evidence"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'evidencias'
  AND (storage.foldername(name))[1] = 'mision-cerosh'
);

CREATE POLICY "Area members update mision cerosh reports"
ON public.mision_cerosh_reports FOR UPDATE TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.memberships m WHERE m.user_id = auth.uid() AND m.area_id = mision_cerosh_reports.area_id)
)
WITH CHECK (
  EXISTS (SELECT 1 FROM public.memberships m WHERE m.user_id = auth.uid() AND m.area_id = mision_cerosh_reports.area_id)
);

CREATE INDEX IF NOT EXISTS idx_memberships_user_area ON public.memberships (user_id, area_id);

CREATE OR REPLACE FUNCTION public.guard_mision_cerosh_review()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.evidence_status IS DISTINCT FROM OLD.evidence_status
     AND NEW.evidence_status IN ('aprobado', 'rechazado')
     AND auth.uid() IS NOT NULL
     AND NOT (public.has_role(auth.uid(), 'super_admin') OR public.has_mision_cerosh_admin(auth.uid())) THEN
    RAISE EXCEPTION 'Solo los administradores de Misión CerOSH pueden aprobar o rechazar soportes';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.guard_mision_cerosh_review() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER trg_guard_mision_cerosh_review
BEFORE UPDATE ON public.mision_cerosh_reports
FOR EACH ROW EXECUTE FUNCTION public.guard_mision_cerosh_review();
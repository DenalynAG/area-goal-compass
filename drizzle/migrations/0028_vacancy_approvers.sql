CREATE OR REPLACE FUNCTION public.is_vacancy_approver(_user_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = _user_id AND lower(email) IN
    ('mariapaula@oshhotels.com','alberto@oshhotels.com','danna@oshhotels.com','mariajose.lara@oshhotels.com'))
$$;
REVOKE EXECUTE ON FUNCTION public.is_vacancy_approver(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_vacancy_approver(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.guard_vacancy_approval() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.approval_status IS DISTINCT FROM OLD.approval_status AND auth.uid() IS NOT NULL THEN
    IF NOT public.is_vacancy_approver(auth.uid()) THEN
      RAISE EXCEPTION 'Solo los aprobadores autorizados pueden aprobar o rechazar vacantes';
    END IF;
    NEW.approved_by := auth.uid();
    NEW.approved_at := now();
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_guard_vacancy_approval ON public.recruitment_vacancies;
CREATE TRIGGER trg_guard_vacancy_approval BEFORE UPDATE ON public.recruitment_vacancies
FOR EACH ROW EXECUTE FUNCTION public.guard_vacancy_approval();

CREATE POLICY "Approvers view and review vacancies" ON public.recruitment_vacancies FOR UPDATE TO authenticated
USING ((select public.is_vacancy_approver((select auth.uid())))) WITH CHECK ((select public.is_vacancy_approver((select auth.uid()))));
CREATE POLICY "Approvers read vacancies" ON public.recruitment_vacancies FOR SELECT TO authenticated
USING ((select public.is_vacancy_approver((select auth.uid()))));
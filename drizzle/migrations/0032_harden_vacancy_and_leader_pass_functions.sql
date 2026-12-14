CREATE OR REPLACE FUNCTION public.is_vacancy_approver(_user_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = _user_id AND u.email_confirmed_at IS NOT NULL AND lower(u.email) IN
    ('mariapaula@oshhotels.com','alberto@oshhotels.com','danna@oshhotels.com','mariajose.lara@oshhotels.com'))
$$;
REVOKE EXECUTE ON FUNCTION public.sync_leader_pass_orden_limpieza_area(uuid, text, uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.sync_leader_pass_accidentes(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_leader_pass_accidentes(text) TO authenticated;
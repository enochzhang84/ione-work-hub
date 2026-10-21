-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

DROP POLICY IF EXISTS "Admins manage roles" ON public.user_roles;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO anon, authenticated, service_role;

GRANT INSERT ON public.user_roles TO authenticated;

GRANT INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;

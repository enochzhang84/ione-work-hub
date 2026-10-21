-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

DROP POLICY IF EXISTS "Anyone can insert page views" ON public.page_views;

DROP POLICY IF EXISTS "First signed-in user can claim admin" ON public.user_roles;

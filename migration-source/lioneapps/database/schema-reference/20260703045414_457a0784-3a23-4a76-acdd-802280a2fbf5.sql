-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

CREATE POLICY "Deny client inserts on page_views"
ON public.page_views
AS RESTRICTIVE
FOR INSERT
TO anon, authenticated
WITH CHECK (false);

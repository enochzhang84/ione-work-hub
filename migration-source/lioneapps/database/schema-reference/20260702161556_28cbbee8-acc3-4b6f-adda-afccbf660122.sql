-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

DROP POLICY IF EXISTS "Anyone can insert exam attempts" ON public.exam_attempts;

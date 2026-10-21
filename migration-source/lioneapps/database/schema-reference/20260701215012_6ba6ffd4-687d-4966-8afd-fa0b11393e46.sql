-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

REVOKE SELECT ON public.quiz_questions FROM anon;

GRANT SELECT (id, question, option_a, option_b, option_c, option_d, category, difficulty, is_active, sort_order, created_at, updated_at)
  ON public.quiz_questions TO anon;

DROP POLICY IF EXISTS "First signed-in user can claim admin" ON public.user_roles;

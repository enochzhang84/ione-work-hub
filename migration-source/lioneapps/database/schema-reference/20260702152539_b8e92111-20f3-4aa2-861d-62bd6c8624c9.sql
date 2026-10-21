-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

GRANT SELECT ON public.quiz_questions TO anon;

GRANT SELECT ON public.quiz_questions TO authenticated;

GRANT ALL ON public.quiz_questions TO service_role;

-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

GRANT SELECT (question_en, option_a_en, option_b_en, option_c_en, option_d_en) ON public.quiz_questions TO anon;

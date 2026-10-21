-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

ALTER TABLE public.quiz_questions
  ADD COLUMN IF NOT EXISTS question_type text NOT NULL DEFAULT 'single_choice';

ALTER TABLE public.quiz_questions
  DROP CONSTRAINT IF EXISTS quiz_questions_question_type_check;

ALTER TABLE public.quiz_questions
  ADD CONSTRAINT quiz_questions_question_type_check
  CHECK (question_type IN (
    'single_choice','image_choice','sign_recognition',
    'multiple_choice','true_false','fill_blank','hotspot'
  ));

GRANT SELECT (question_type) ON public.quiz_questions TO anon;

GRANT SELECT (question_type) ON public.quiz_questions TO authenticated;

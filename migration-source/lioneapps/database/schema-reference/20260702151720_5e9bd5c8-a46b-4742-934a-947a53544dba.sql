-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

ALTER TABLE public.quiz_questions ADD COLUMN IF NOT EXISTS image_url text;

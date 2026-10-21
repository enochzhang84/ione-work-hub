-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

ALTER TABLE public.question_bank_nodes
  ADD COLUMN IF NOT EXISTS source TEXT,
  ADD COLUMN IF NOT EXISTS include_in_exam BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS notes TEXT;

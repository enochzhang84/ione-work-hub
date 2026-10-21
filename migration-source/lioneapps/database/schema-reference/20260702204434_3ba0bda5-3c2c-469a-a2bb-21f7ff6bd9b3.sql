-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

ALTER TABLE public.tool_categories
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'live'
  CHECK (status IN ('developing','live','paused','hidden'));

ALTER TABLE public.tool_items
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'live'
  CHECK (status IN ('developing','live','paused','hidden'));

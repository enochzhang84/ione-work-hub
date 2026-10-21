-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

ALTER TABLE public.tool_items ADD COLUMN IF NOT EXISTS icon text;

-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

ALTER TABLE public.tool_items 
  ADD COLUMN IF NOT EXISTS page_title text,
  ADD COLUMN IF NOT EXISTS external_url text,
  ADD COLUMN IF NOT EXISTS internal_url text,
  ADD COLUMN IF NOT EXISTS button_url text;

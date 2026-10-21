-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

ALTER TABLE public.pages ADD COLUMN IF NOT EXISTS show_in_admin_shortcut BOOLEAN NOT NULL DEFAULT false;

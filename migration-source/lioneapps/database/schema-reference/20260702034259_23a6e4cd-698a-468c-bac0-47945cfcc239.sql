-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

ALTER TABLE public.tool_items
  ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.tool_items(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_tool_items_parent ON public.tool_items(page_id, parent_id, sort_order);

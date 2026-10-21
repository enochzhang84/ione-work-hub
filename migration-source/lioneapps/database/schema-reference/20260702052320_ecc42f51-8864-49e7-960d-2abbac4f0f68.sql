-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

CREATE TABLE public.tool_plugins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  category text,
  icon text,
  version text NOT NULL DEFAULT '1.0.0',
  component_key text NOT NULL,
  default_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  enabled boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.tool_plugins TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.tool_plugins TO authenticated;

GRANT ALL ON public.tool_plugins TO service_role;

ALTER TABLE public.tool_plugins ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_tool_plugins_updated
  BEFORE UPDATE ON public.tool_plugins
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

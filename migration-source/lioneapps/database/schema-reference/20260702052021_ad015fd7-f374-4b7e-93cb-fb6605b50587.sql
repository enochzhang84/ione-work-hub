-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

CREATE TABLE public.product_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  tagline text,
  icon text,
  category text,
  enabled boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_modules TO authenticated;

GRANT SELECT ON public.product_modules TO anon;

GRANT ALL ON public.product_modules TO service_role;

ALTER TABLE public.product_modules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read enabled modules"
  ON public.product_modules FOR SELECT
  USING (enabled = true);

CREATE TRIGGER product_modules_updated_at
  BEFORE UPDATE ON public.product_modules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX product_modules_enabled_sort_idx ON public.product_modules (enabled, sort_order);

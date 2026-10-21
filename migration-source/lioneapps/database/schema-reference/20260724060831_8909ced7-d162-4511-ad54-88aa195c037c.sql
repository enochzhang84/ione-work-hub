-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

CREATE TABLE public.solution_product_brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_code text NOT NULL UNIQUE,
  name text NOT NULL,
  name_zh text,
  name_en text,
  logo_url text,
  website_url text,
  country text,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.solution_product_brands TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.solution_product_brands TO authenticated;

GRANT ALL ON public.solution_product_brands TO service_role;

ALTER TABLE public.solution_product_brands ENABLE ROW LEVEL SECURITY;

CREATE POLICY "brands public read active" ON public.solution_product_brands
  FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE TRIGGER solution_product_brands_set_updated_at
  BEFORE UPDATE ON public.solution_product_brands
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.solution_product_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  builder_type text NOT NULL CHECK (builder_type IN ('pc','nas','home-network','shared','service')),
  code text NOT NULL,
  name_zh text NOT NULL,
  name_en text NOT NULL,
  parent_code text,
  icon text,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (builder_type, code)
);

GRANT SELECT ON public.solution_product_categories TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.solution_product_categories TO authenticated;

GRANT ALL ON public.solution_product_categories TO service_role;

ALTER TABLE public.solution_product_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "categories public read active" ON public.solution_product_categories
  FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE TRIGGER solution_product_categories_set_updated_at
  BEFORE UPDATE ON public.solution_product_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.sb_products
  ADD COLUMN IF NOT EXISTS product_code text,
  ADD COLUMN IF NOT EXISTS sku text,
  ADD COLUMN IF NOT EXISTS brand_id uuid REFERENCES public.solution_product_brands(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS builder_types text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS short_description_zh text,
  ADD COLUMN IF NOT EXISTS short_description_en text,
  ADD COLUMN IF NOT EXISTS manufacturer_url text,
  ADD COLUMN IF NOT EXISTS usage_tags text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS monthly_fee numeric(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS annual_fee numeric(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS stock_quantity integer,
  ADD COLUMN IF NOT EXISTS lead_time_days integer,
  ADD COLUMN IF NOT EXISTS warranty_months integer,
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS sb_products_product_code_key
  ON public.sb_products (product_code) WHERE product_code IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_sb_products_brand ON public.sb_products (brand_id);

CREATE INDEX IF NOT EXISTS idx_sb_products_builder_types ON public.sb_products USING gin (builder_types);

CREATE INDEX IF NOT EXISTS idx_sb_products_usage_tags ON public.sb_products USING gin (usage_tags);

CREATE INDEX IF NOT EXISTS idx_sb_products_deleted ON public.sb_products (deleted_at);

DROP POLICY IF EXISTS "sb_products public read visible" ON public.sb_products;

CREATE POLICY "sb_products public read visible" ON public.sb_products
  FOR SELECT TO anon, authenticated
  USING (is_visible = true AND deleted_at IS NULL);

CREATE TABLE public.solution_price_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.sb_products(id) ON DELETE CASCADE,
  field text NOT NULL,          -- list_price | cost_price | install_fee | monthly_fee | annual_fee
  old_value numeric(12,2),
  new_value numeric(12,2),
  currency text NOT NULL DEFAULT 'USD',
  changed_by uuid,
  changed_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.solution_price_history TO authenticated;

GRANT ALL ON public.solution_price_history TO service_role;

ALTER TABLE public.solution_price_history ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_price_history_product ON public.solution_price_history (product_id, changed_at DESC);

CREATE OR REPLACE FUNCTION public.sb_products_capture_price_history()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
BEGIN
  IF NEW.list_price IS DISTINCT FROM OLD.list_price THEN
    INSERT INTO public.solution_price_history(product_id, field, old_value, new_value, currency, changed_by)
      VALUES (NEW.id, 'list_price', OLD.list_price, NEW.list_price, NEW.currency, uid);
    NEW.price_updated_at := now();
  END IF;
  IF NEW.cost_price IS DISTINCT FROM OLD.cost_price THEN
    INSERT INTO public.solution_price_history(product_id, field, old_value, new_value, currency, changed_by)
      VALUES (NEW.id, 'cost_price', OLD.cost_price, NEW.cost_price, NEW.currency, uid);
  END IF;
  IF NEW.install_fee IS DISTINCT FROM OLD.install_fee THEN
    INSERT INTO public.solution_price_history(product_id, field, old_value, new_value, currency, changed_by)
      VALUES (NEW.id, 'install_fee', OLD.install_fee, NEW.install_fee, NEW.currency, uid);
  END IF;
  IF NEW.monthly_fee IS DISTINCT FROM OLD.monthly_fee THEN
    INSERT INTO public.solution_price_history(product_id, field, old_value, new_value, currency, changed_by)
      VALUES (NEW.id, 'monthly_fee', OLD.monthly_fee, NEW.monthly_fee, NEW.currency, uid);
  END IF;
  IF NEW.annual_fee IS DISTINCT FROM OLD.annual_fee THEN
    INSERT INTO public.solution_price_history(product_id, field, old_value, new_value, currency, changed_by)
      VALUES (NEW.id, 'annual_fee', OLD.annual_fee, NEW.annual_fee, NEW.currency, uid);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER sb_products_price_history
  BEFORE UPDATE ON public.sb_products
  FOR EACH ROW EXECUTE FUNCTION public.sb_products_capture_price_history();

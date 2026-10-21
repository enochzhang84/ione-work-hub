-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

CREATE TABLE public.sb_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL,             -- e.g. pc-cpu, pc-gpu, nas-chassis, net-router, service
  subcategory TEXT,
  slug TEXT NOT NULL UNIQUE,
  name_zh TEXT NOT NULL,
  name_en TEXT NOT NULL,
  brand TEXT,
  model TEXT,
  description_zh TEXT,
  description_en TEXT,
  image_url TEXT,
  specs JSONB NOT NULL DEFAULT '{}'::jsonb,       -- socket, tdp, form_factor, length_mm, capacity_tb, etc.
  compat JSONB NOT NULL DEFAULT '{}'::jsonb,      -- normalized compatibility keys
  cost_price NUMERIC(12,2),                       -- internal cost (never surface publicly)
  list_price NUMERIC(12,2) NOT NULL DEFAULT 0,    -- display price
  install_fee NUMERIC(12,2) NOT NULL DEFAULT 0,
  stock_status TEXT NOT NULL DEFAULT 'in_stock',  -- in_stock | special_order | out_of_stock | discontinued
  is_visible BOOLEAN NOT NULL DEFAULT true,
  is_sample BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  price_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT sb_products_stock_check CHECK (stock_status IN ('in_stock','special_order','out_of_stock','discontinued'))
);

CREATE INDEX idx_sb_products_cat ON public.sb_products(category, sort_order);

CREATE INDEX idx_sb_products_visible ON public.sb_products(is_visible);

GRANT SELECT ON public.sb_products TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.sb_products TO authenticated;

GRANT ALL ON public.sb_products TO service_role;

ALTER TABLE public.sb_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "sb_products public read visible"
  ON public.sb_products FOR SELECT
  TO anon, authenticated
  USING (is_visible = true);

CREATE TRIGGER sb_products_set_updated_at
  BEFORE UPDATE ON public.sb_products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

GRANT SELECT ON public.sb_settings TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON public.sb_settings TO authenticated;

GRANT ALL ON public.sb_settings TO service_role;

ALTER TABLE public.sb_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "sb_settings public read"
  ON public.sb_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE TABLE public.sb_solutions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  solution_number TEXT NOT NULL UNIQUE DEFAULT ('LA-' || to_char(now(),'YYYYMMDD') || '-' || nextval('public.sb_solution_seq')),
  solution_type TEXT NOT NULL,                       -- pc | nas | home-network | full-solution
  title TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'zh',
  currency TEXT NOT NULL DEFAULT 'USD',

  -- customer info (all optional)
  customer_name TEXT,
  customer_email TEXT,
  customer_phone TEXT,
  organization_name TEXT,
  customer_city TEXT,
  customer_budget TEXT,
  customer_timeline TEXT,
  customer_notes TEXT,

  -- computed totals snapshot
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  service_fee NUMERIC(12,2) NOT NULL DEFAULT 0,
  tax_rate NUMERIC(6,4) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount NUMERIC(12,2) NOT NULL DEFAULT 0,
  one_time_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  monthly_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  annual_total NUMERIC(12,2) NOT NULL DEFAULT 0,

  -- full configuration snapshot (line items with prices captured at save time)
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,          -- raw user selections
  computed JSONB NOT NULL DEFAULT '{}'::jsonb,        -- derived outputs (power, raid capacity, etc.)
  compat_warnings JSONB NOT NULL DEFAULT '[]'::jsonb,

  status TEXT NOT NULL DEFAULT 'draft',               -- draft | submitted | contacted | quoted | accepted | rejected | completed | archived
  source TEXT NOT NULL DEFAULT 'builder',
  admin_notes TEXT,
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  -- sharing
  share_token TEXT UNIQUE,
  share_expires_at TIMESTAMPTZ,

  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT sb_solutions_status_check CHECK (status IN ('draft','submitted','contacted','quoted','accepted','rejected','completed','archived'))
);

CREATE INDEX idx_sb_solutions_created_by ON public.sb_solutions(created_by, created_at DESC);

CREATE INDEX idx_sb_solutions_status ON public.sb_solutions(status);

CREATE INDEX idx_sb_solutions_share ON public.sb_solutions(share_token) WHERE share_token IS NOT NULL;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.sb_solutions TO authenticated;

GRANT INSERT ON public.sb_solutions TO anon;

GRANT ALL ON public.sb_solutions TO service_role;

ALTER TABLE public.sb_solutions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "sb_solutions anon insert"
  ON public.sb_solutions FOR INSERT
  TO anon
  WITH CHECK (created_by IS NULL);

CREATE TRIGGER sb_solutions_set_updated_at
  BEFORE UPDATE ON public.sb_solutions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

ALTER TABLE public.sb_products
  ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES public.solution_product_categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS series text,
  ADD COLUMN IF NOT EXISTS generation text,
  ADD COLUMN IF NOT EXISTS codename text,
  ADD COLUMN IF NOT EXISTS architecture text,
  ADD COLUMN IF NOT EXISTS launch_year integer,
  ADD COLUMN IF NOT EXISTS launch_date date,
  ADD COLUMN IF NOT EXISTS gallery_urls text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS specification_pdf_url text,
  ADD COLUMN IF NOT EXISTS performance_scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS data_completeness text NOT NULL DEFAULT 'partial',
  ADD COLUMN IF NOT EXISTS internal_notes text;

CREATE INDEX IF NOT EXISTS idx_sb_products_category_id ON public.sb_products(category_id);

CREATE INDEX IF NOT EXISTS idx_sb_products_generation ON public.sb_products(generation) WHERE generation IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_sb_products_completeness ON public.sb_products(data_completeness);

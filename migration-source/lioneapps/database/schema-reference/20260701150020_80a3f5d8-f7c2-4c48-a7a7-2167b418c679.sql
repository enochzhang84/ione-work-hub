-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

CREATE TABLE public.pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  nav_label text NOT NULL,
  page_type text NOT NULL DEFAULT 'content',
  content jsonb NOT NULL DEFAULT '[]'::jsonb,
  show_in_nav boolean NOT NULL DEFAULT true,
  is_visible boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.pages TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.pages TO authenticated;

GRANT ALL ON public.pages TO service_role;

ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Visible pages public" ON public.pages FOR SELECT TO anon, authenticated USING (is_visible = true);

CREATE TRIGGER pages_set_updated_at BEFORE UPDATE ON public.pages FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

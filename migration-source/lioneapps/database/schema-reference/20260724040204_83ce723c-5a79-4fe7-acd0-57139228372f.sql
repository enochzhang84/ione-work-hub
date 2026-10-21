-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

ALTER TABLE public.blog_posts
  ADD COLUMN IF NOT EXISTS title_zh text,
  ADD COLUMN IF NOT EXISTS title_en text,
  ADD COLUMN IF NOT EXISTS slug_en text,
  ADD COLUMN IF NOT EXISTS excerpt_zh text,
  ADD COLUMN IF NOT EXISTS excerpt_en text,
  ADD COLUMN IF NOT EXISTS content_zh text,
  ADD COLUMN IF NOT EXISTS content_en text,
  ADD COLUMN IF NOT EXISTS cover_alt_zh text,
  ADD COLUMN IF NOT EXISTS cover_alt_en text,
  ADD COLUMN IF NOT EXISTS seo_title_zh text,
  ADD COLUMN IF NOT EXISTS seo_title_en text,
  ADD COLUMN IF NOT EXISTS meta_description_zh text,
  ADD COLUMN IF NOT EXISTS meta_description_en text,
  ADD COLUMN IF NOT EXISTS reading_time integer,
  ADD COLUMN IF NOT EXISTS og_image_url text,
  ADD COLUMN IF NOT EXISTS scheduled_at timestamptz,
  ADD COLUMN IF NOT EXISTS allow_comments boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS deleted_at timestamptz,
  ADD COLUMN IF NOT EXISTS category_id uuid;

CREATE TABLE IF NOT EXISTS public.blog_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_zh text NOT NULL,
  name_en text NOT NULL,
  description_zh text,
  description_en text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.blog_categories TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON public.blog_categories TO authenticated;

GRANT ALL ON public.blog_categories TO service_role;

ALTER TABLE public.blog_categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active categories" ON public.blog_categories;

CREATE POLICY "Public read active categories" ON public.blog_categories
  FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Admins manage categories" ON public.blog_categories;

DROP TRIGGER IF EXISTS blog_categories_updated_at ON public.blog_categories;

CREATE TRIGGER blog_categories_updated_at BEFORE UPDATE ON public.blog_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.blog_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_zh text NOT NULL,
  name_en text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.blog_tags TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON public.blog_tags TO authenticated;

GRANT ALL ON public.blog_tags TO service_role;

ALTER TABLE public.blog_tags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read tags" ON public.blog_tags;

CREATE POLICY "Public read tags" ON public.blog_tags FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins manage tags" ON public.blog_tags;

CREATE TABLE IF NOT EXISTS public.blog_post_tags (
  post_id uuid NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES public.blog_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

GRANT SELECT ON public.blog_post_tags TO anon, authenticated;

GRANT INSERT, DELETE ON public.blog_post_tags TO authenticated;

GRANT ALL ON public.blog_post_tags TO service_role;

ALTER TABLE public.blog_post_tags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read post_tags" ON public.blog_post_tags;

CREATE POLICY "Public read post_tags" ON public.blog_post_tags FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins manage post_tags" ON public.blog_post_tags;

CREATE INDEX IF NOT EXISTS blog_posts_status_pub_idx ON public.blog_posts(status, published_at DESC);

CREATE INDEX IF NOT EXISTS blog_posts_category_idx ON public.blog_posts(category_id);

CREATE INDEX IF NOT EXISTS blog_posts_featured_idx ON public.blog_posts(featured) WHERE featured = true;

CREATE INDEX IF NOT EXISTS blog_posts_deleted_idx ON public.blog_posts(deleted_at);

DROP POLICY IF EXISTS "Public read published posts" ON public.blog_posts;

CREATE POLICY "Public read published posts" ON public.blog_posts
  FOR SELECT USING (status = 'published' AND deleted_at IS NULL);

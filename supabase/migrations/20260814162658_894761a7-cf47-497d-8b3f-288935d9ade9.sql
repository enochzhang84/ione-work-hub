-- Per-user custom websites
CREATE TABLE public.user_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  url text NOT NULL,
  icon_url text,
  category_id uuid REFERENCES public.resource_categories(id) ON DELETE SET NULL,
  group_id uuid,
  description_en text,
  description_zh text,
  tags text[] NOT NULL DEFAULT '{}',
  sort_order integer NOT NULL DEFAULT 0,
  is_hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_resources TO authenticated;
GRANT ALL ON public.user_resources TO service_role;
ALTER TABLE public.user_resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own user_resources" ON public.user_resources FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER user_resources_touch BEFORE UPDATE ON public.user_resources
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Per-user overrides for public catalog entries (hide + personal ordering)
CREATE TABLE public.user_resource_prefs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  resource_id uuid NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  sort_order integer,
  is_hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, resource_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_resource_prefs TO authenticated;
GRANT ALL ON public.user_resource_prefs TO service_role;
ALTER TABLE public.user_resource_prefs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own user_resource_prefs" ON public.user_resource_prefs FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER user_resource_prefs_touch BEFORE UPDATE ON public.user_resource_prefs
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Per-user quick apps launcher
CREATE TABLE public.user_quick_apps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_type text NOT NULL CHECK (item_type IN ('system_page','tool','website','custom')),
  item_id text,
  name text NOT NULL,
  name_zh text,
  icon text,
  url text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_quick_apps TO authenticated;
GRANT ALL ON public.user_quick_apps TO service_role;
ALTER TABLE public.user_quick_apps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own user_quick_apps" ON public.user_quick_apps FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER user_quick_apps_touch BEFORE UPDATE ON public.user_quick_apps
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
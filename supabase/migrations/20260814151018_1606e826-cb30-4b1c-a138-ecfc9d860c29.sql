INSERT INTO public.tools (name, slug, icon, description, category_id, route, is_pro, enabled, sort_order, name_en, name_zh, description_en, description_zh)
VALUES (
  'Photo Wall Studio',
  'photo-wall',
  'Images',
  'Build photo walls and export MP4 videos with templates, text, music, animations and a timeline.',
  '09da2156-30d0-4acd-ae66-973fe6f2cacf',
  '/app/tools/photo-wall',
  false,
  true,
  11,
  'Photo Wall Studio',
  '照片墙工作室',
  'Build photo walls and export MP4 videos with templates, text, music, animations and a timeline.',
  '批量图片、模板、文字与经文、背景音乐、动画布局、时间轴与 MP4 导出。'
)
ON CONFLICT (slug) DO UPDATE SET
  route = EXCLUDED.route,
  category_id = EXCLUDED.category_id,
  icon = EXCLUDED.icon,
  name_en = EXCLUDED.name_en,
  name_zh = EXCLUDED.name_zh,
  description_en = EXCLUDED.description_en,
  description_zh = EXCLUDED.description_zh,
  enabled = true;
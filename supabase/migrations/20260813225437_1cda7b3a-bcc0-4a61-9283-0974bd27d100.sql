ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'en';
ALTER TABLE public.profiles ADD CONSTRAINT profiles_language_check CHECK (language IN ('en','zh-CN'));

ALTER TABLE public.tools
  ADD COLUMN IF NOT EXISTS name_en text,
  ADD COLUMN IF NOT EXISTS name_zh text,
  ADD COLUMN IF NOT EXISTS description_en text,
  ADD COLUMN IF NOT EXISTS description_zh text;

ALTER TABLE public.tool_categories
  ADD COLUMN IF NOT EXISTS name_en text,
  ADD COLUMN IF NOT EXISTS name_zh text,
  ADD COLUMN IF NOT EXISTS description_en text,
  ADD COLUMN IF NOT EXISTS description_zh text;

UPDATE public.tools SET name_en = COALESCE(name_en, name), description_en = COALESCE(description_en, description);
UPDATE public.tool_categories SET name_en = COALESCE(name_en, name), description_en = COALESCE(description_en, description);

UPDATE public.tool_categories AS c SET name_zh = v.nz, description_zh = v.dz
FROM (VALUES
  ('it-network','IT 与网络','网络与 IT 实用工具'),
  ('business','商业工具','商务办公助手'),
  ('finance','财务工具','金钱与利润'),
  ('construction','装修与工程','施工与建造工具'),
  ('text-data','文本与数据','文本与数据处理'),
  ('developer','开发工具','开发者实用工具'),
  ('images','图片工具','图片处理工具'),
  ('daily-tools','日常工具','日常实用小工具')
) AS v(slug, nz, dz)
WHERE c.slug = v.slug;

UPDATE public.tools AS t SET name_zh = v.nz, description_zh = v.dz
FROM (VALUES
  ('unit-converter','单位换算','快速转换常用单位'),
  ('percentage-calculator','百分比计算','百分比、增长、折扣与毛利'),
  ('qr-code-generator','二维码生成','生成并下载二维码'),
  ('password-generator','密码生成','生成高强度随机密码'),
  ('json-formatter','JSON 格式化','格式化、压缩并校验 JSON'),
  ('base64','Base64 工具','Base64 编码与解码'),
  ('text-tools','文本工具','字数统计、大小写与清理'),
  ('timestamp-converter','时间戳转换','Unix 时间与日期互转'),
  ('ip-calculator','IP / 网络计算','CIDR、子网、网络与广播地址'),
  ('profit-calculator','利润计算','利润、毛利率与加价')
) AS v(slug, nz, dz)
WHERE t.slug = v.slug;
-- ============ CATEGORIES ============
CREATE TABLE public.resource_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en text NOT NULL,
  name_zh text NOT NULL,
  icon text,
  description_en text,
  description_zh text,
  sort_order integer NOT NULL DEFAULT 0,
  is_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.resource_categories TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.resource_categories TO authenticated;
GRANT ALL ON public.resource_categories TO service_role;
ALTER TABLE public.resource_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "resource_categories_read" ON public.resource_categories
  FOR SELECT TO authenticated USING (is_enabled OR public.is_staff(auth.uid()));
CREATE POLICY "resource_categories_write" ON public.resource_categories
  FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- ============ RESOURCES ============
CREATE TABLE public.resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  url text NOT NULL,
  category_id uuid REFERENCES public.resource_categories(id) ON DELETE SET NULL,
  description_en text,
  description_zh text,
  icon_url text,
  tags text[] NOT NULL DEFAULT '{}',
  is_featured boolean NOT NULL DEFAULT false,
  is_enabled boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX resources_category_idx ON public.resources(category_id, sort_order);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resources TO authenticated;
GRANT ALL ON public.resources TO service_role;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "resources_read" ON public.resources
  FOR SELECT TO authenticated USING (is_enabled OR public.is_staff(auth.uid()));
CREATE POLICY "resources_write" ON public.resources
  FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- ============ FAVORITES ============
CREATE TABLE public.resource_favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  resource_id uuid NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, resource_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resource_favorites TO authenticated;
GRANT ALL ON public.resource_favorites TO service_role;
ALTER TABLE public.resource_favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "resource_favorites_own" ON public.resource_favorites
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ HISTORY ============
CREATE TABLE public.resource_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  resource_id uuid NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  visit_count integer NOT NULL DEFAULT 1,
  visited_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, resource_id)
);
CREATE INDEX resource_history_recent_idx ON public.resource_history(user_id, visited_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resource_history TO authenticated;
GRANT ALL ON public.resource_history TO service_role;
ALTER TABLE public.resource_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "resource_history_own" ON public.resource_history
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============ TIMESTAMP TRIGGERS ============
CREATE TRIGGER resource_categories_touch BEFORE UPDATE ON public.resource_categories
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER resources_touch BEFORE UPDATE ON public.resources
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ============ SEED CATEGORIES ============
INSERT INTO public.resource_categories (name_en, name_zh, icon, description_en, description_zh, sort_order) VALUES
  ('Browsers','浏览器','Globe','Web browsers','网页浏览器',1),
  ('Email','邮件','Mail','Email services','电子邮箱服务',2),
  ('Video','视频网站','Play','Video and streaming platforms','视频与流媒体平台',3),
  ('Social','社交网络','Users','Social networks and messaging','社交网络与即时通讯',4),
  ('Code & Git','代码与版本管理','GitBranch','Code hosting and playgrounds','代码托管与在线编辑',5),
  ('Website Inspiration','网站设计参考','LayoutTemplate','UI and landing page inspiration','界面与落地页设计灵感',6),
  ('AI','AI 工具','Sparkles','AI assistants and builders','AI 助手与生成工具',7),
  ('Design','设计工具','Palette','Design and color tools','设计与配色工具',8),
  ('Fonts & Icons','字体与图标','Type','Typefaces and icon libraries','字体与图标库',9),
  ('Images','图片资源','Image','Stock photos and illustrations','图片素材与插画',10),
  ('Development','开发资源','Code','Docs, frameworks and runtimes','文档、框架与运行时',11),
  ('Database','数据库','Database','Databases and backends','数据库与后端服务',12),
  ('Hosting & Cloud','云服务与托管','Cloud','Hosting and cloud platforms','托管与云计算平台',13),
  ('Domain & DNS','域名与 DNS','Link','Domain registrars and DNS','域名注册与 DNS 服务',14),
  ('Website Testing','网站测试','Gauge','Performance and compatibility testing','性能与兼容性测试',15),
  ('SEO & Analytics','SEO 与数据分析','TrendingUp','Search and analytics tools','搜索与数据分析工具',16),
  ('Security','网站安全','ShieldCheck','Website security checks','网站安全检测',17),
  ('Office & Productivity','办公效率','Briefcase','Office suites and collaboration','办公套件与协作工具',18),
  ('Search','搜索引擎','Search','Search engines','搜索引擎',19),
  ('News','新闻资讯','Newspaper','News and current affairs','新闻与时事资讯',20),
  ('Shopping','购物网站','ShoppingCart','Online shopping','在线购物',21),
  ('Utilities','在线辅助','Wrench','Handy online utilities','实用在线小工具',22);

-- ============ SEED WEBSITES ============
WITH cats AS (SELECT id, name_en FROM public.resource_categories),
v(name, url, cat, den, dzh, feat) AS (VALUES
  ('Google Chrome','https://www.google.com/chrome/','Browsers','Fast browser by Google','Google 出品的高速浏览器',false),
  ('Microsoft Edge','https://www.microsoft.com/edge','Browsers','Chromium browser by Microsoft','微软基于 Chromium 的浏览器',false),
  ('Mozilla Firefox','https://www.mozilla.org/firefox/','Browsers','Open source privacy browser','开源注重隐私的浏览器',false),
  ('Safari','https://www.apple.com/safari/','Browsers','Apple''s native browser','Apple 原生浏览器',false),
  ('Brave','https://brave.com','Browsers','Privacy browser with ad blocking','内置广告拦截的隐私浏览器',false),
  ('Opera','https://www.opera.com','Browsers','Feature rich browser','功能丰富的浏览器',false),
  ('Arc','https://arc.net','Browsers','Reimagined browser workspace','重新设计的浏览器工作空间',false),
  ('Vivaldi','https://vivaldi.com','Browsers','Highly customizable browser','高度可定制的浏览器',false),
  ('Gmail','https://mail.google.com','Email','Google email service','Google 邮箱服务',false),
  ('Outlook','https://outlook.live.com','Email','Microsoft email service','微软邮箱服务',false),
  ('Yahoo Mail','https://mail.yahoo.com','Email','Yahoo email service','Yahoo 邮箱服务',false),
  ('Proton Mail','https://proton.me/mail','Email','Encrypted private email','端到端加密邮箱',false),
  ('iCloud Mail','https://www.icloud.com/mail','Email','Apple email service','Apple 邮箱服务',false),
  ('Zoho Mail','https://www.zoho.com/mail/','Email','Business email hosting','企业邮箱托管',false),
  ('Fastmail','https://www.fastmail.com','Email','Fast ad-free email','快速无广告邮箱',false),
  ('YouTube','https://www.youtube.com','Video','Video sharing and streaming','视频分享与在线视频平台',true),
  ('Vimeo','https://vimeo.com','Video','High quality video hosting','高质量视频托管平台',false),
  ('Twitch','https://www.twitch.tv','Video','Live streaming platform','直播平台',false),
  ('TikTok','https://www.tiktok.com','Video','Short video platform','短视频平台',false),
  ('Dailymotion','https://www.dailymotion.com','Video','Video sharing platform','视频分享平台',false),
  ('Bilibili','https://www.bilibili.com','Video','Chinese video community','中文视频社区',false),
  ('Facebook','https://www.facebook.com','Social','Social network','社交网络',false),
  ('Instagram','https://www.instagram.com','Social','Photo and video sharing','照片与视频分享',false),
  ('X','https://x.com','Social','Short posts and news feed','短内容与实时资讯',false),
  ('LinkedIn','https://www.linkedin.com','Social','Professional network','职业社交网络',false),
  ('Reddit','https://www.reddit.com','Social','Community discussion','社区讨论平台',false),
  ('Threads','https://www.threads.net','Social','Text based social app','以文字为主的社交应用',false),
  ('Pinterest','https://www.pinterest.com','Social','Visual discovery boards','视觉灵感收集平台',false),
  ('Discord','https://discord.com','Social','Community chat and voice','社群聊天与语音',false),
  ('Telegram','https://web.telegram.org','Social','Fast secure messaging','快速安全的即时通讯',false),
  ('WhatsApp Web','https://web.whatsapp.com','Social','Messaging in the browser','浏览器版即时通讯',false),
  ('GitHub','https://github.com','Code & Git','Code hosting and collaboration','代码托管与协作平台',true),
  ('GitLab','https://gitlab.com','Code & Git','DevOps and Git hosting','DevOps 与 Git 托管',false),
  ('Bitbucket','https://bitbucket.org','Code & Git','Git hosting by Atlassian','Atlassian 的 Git 托管',false),
  ('Stack Overflow','https://stackoverflow.com','Code & Git','Developer Q&A community','开发者问答社区',false),
  ('CodePen','https://codepen.io','Code & Git','Front-end playground','前端在线演练场',false),
  ('JSFiddle','https://jsfiddle.net','Code & Git','Quick JS sandbox','轻量 JS 沙盒',false),
  ('StackBlitz','https://stackblitz.com','Code & Git','Instant dev environments','即时在线开发环境',false),
  ('Replit','https://replit.com','Code & Git','Cloud coding workspace','云端编程工作空间',false),
  ('CodeSandbox','https://codesandbox.io','Code & Git','Online code sandbox','在线代码沙盒',false),
  ('Awwwards','https://www.awwwards.com','Website Inspiration','Award winning web design','获奖网页设计精选',false),
  ('Behance','https://www.behance.net','Website Inspiration','Creative portfolio showcase','创意作品集展示',false),
  ('Dribbble','https://dribbble.com','Website Inspiration','UI design inspiration','界面设计灵感',false),
  ('Mobbin','https://mobbin.com','Website Inspiration','Mobile and web UI patterns','移动与网页界面案例库',false),
  ('Land-book','https://land-book.com','Website Inspiration','Landing page gallery','落地页作品集',false),
  ('Lapa Ninja','https://www.lapa.ninja','Website Inspiration','Landing page inspiration','落地页设计灵感',false),
  ('One Page Love','https://onepagelove.com','Website Inspiration','Single page website gallery','单页网站案例集',false),
  ('SiteInspire','https://www.siteinspire.com','Website Inspiration','Curated web design','精选网页设计',false),
  ('Godly','https://godly.website','Website Inspiration','Astronomically good design','极致优秀的网页设计',false),
  ('Minimal Gallery','https://minimal.gallery','Website Inspiration','Minimal website showcase','极简网站展示',false),
  ('ChatGPT','https://chat.openai.com','AI','AI assistant by OpenAI','OpenAI 的 AI 助手',true),
  ('Claude','https://claude.ai','AI','AI assistant by Anthropic','Anthropic 的 AI 助手',false),
  ('Gemini','https://gemini.google.com','AI','AI assistant by Google','Google 的 AI 助手',false),
  ('Perplexity','https://www.perplexity.ai','AI','AI powered answer engine','AI 搜索问答引擎',false),
  ('Lovable','https://lovable.dev','AI','Build apps by chatting','用对话构建应用',true),
  ('v0','https://v0.dev','AI','Generative UI builder','生成式界面构建工具',false),
  ('Bolt','https://bolt.new','AI','AI full-stack app builder','AI 全栈应用构建工具',false),
  ('Cursor','https://cursor.com','AI','AI first code editor','AI 优先的代码编辑器',false),
  ('Figma','https://www.figma.com','Design','Collaborative interface design','协作式界面设计工具',true),
  ('Canva','https://www.canva.com','Design','Easy graphic design','简单易用的平面设计',false),
  ('Adobe','https://www.adobe.com','Design','Creative software suite','创意软件套件',false),
  ('Framer','https://www.framer.com','Design','Design and publish sites','设计并发布网站',false),
  ('Penpot','https://penpot.app','Design','Open source design tool','开源设计工具',false),
  ('Coolors','https://coolors.co','Design','Color palette generator','配色方案生成器',false),
  ('Color Hunt','https://colorhunt.co','Design','Curated color palettes','精选配色方案',false),
  ('Adobe Color','https://color.adobe.com','Design','Color wheel and themes','色轮与配色主题',false),
  ('Google Fonts','https://fonts.google.com','Fonts & Icons','Free open source fonts','免费开源字体库',false),
  ('Font Awesome','https://fontawesome.com','Fonts & Icons','Popular icon library','热门图标库',false),
  ('Lucide','https://lucide.dev','Fonts & Icons','Clean open source icons','简洁的开源图标库',false),
  ('Heroicons','https://heroicons.com','Fonts & Icons','Icons by the Tailwind team','Tailwind 团队的图标库',false),
  ('Icons8','https://icons8.com','Fonts & Icons','Icons and illustrations','图标与插画资源',false),
  ('Flaticon','https://www.flaticon.com','Fonts & Icons','Huge icon collection','海量图标合集',false),
  ('Unsplash','https://unsplash.com','Images','Free high quality photos','免费高质量图片',false),
  ('Pexels','https://www.pexels.com','Images','Free stock photos and video','免费图片与视频素材',false),
  ('Pixabay','https://pixabay.com','Images','Free media library','免费多媒体素材库',false),
  ('Freepik','https://www.freepik.com','Images','Vectors and graphics','矢量图与设计素材',false),
  ('unDraw','https://undraw.co','Images','Open source illustrations','开源插画素材',false),
  ('Storyset','https://storyset.com','Images','Customizable illustrations','可定制插画素材',false),
  ('MDN Web Docs','https://developer.mozilla.org','Development','Web platform documentation','Web 平台权威文档',false),
  ('W3Schools','https://www.w3schools.com','Development','Web tutorials and references','网页开发教程与参考',false),
  ('React','https://react.dev','Development','UI library documentation','UI 库官方文档',false),
  ('Vite','https://vite.dev','Development','Next generation build tool','新一代前端构建工具',false),
  ('Next.js','https://nextjs.org','Development','React framework','React 应用框架',false),
  ('Tailwind CSS','https://tailwindcss.com','Development','Utility-first CSS framework','实用类优先的 CSS 框架',false),
  ('TypeScript','https://www.typescriptlang.org','Development','Typed JavaScript','带类型的 JavaScript',false),
  ('Node.js','https://nodejs.org','Development','JavaScript runtime','JavaScript 运行时',false),
  ('npm','https://www.npmjs.com','Development','JavaScript package registry','JavaScript 包管理仓库',false),
  ('Supabase','https://supabase.com','Database','Postgres backend platform','基于 Postgres 的后端平台',true),
  ('Firebase','https://firebase.google.com','Database','App backend by Google','Google 的应用后端服务',false),
  ('PostgreSQL','https://www.postgresql.org','Database','Advanced open source database','先进的开源数据库',false),
  ('MongoDB','https://www.mongodb.com','Database','Document database','文档型数据库',false),
  ('Neon','https://neon.tech','Database','Serverless Postgres','Serverless Postgres 服务',false),
  ('PlanetScale','https://planetscale.com','Database','Serverless MySQL platform','Serverless MySQL 平台',false),
  ('Cloudflare','https://www.cloudflare.com','Hosting & Cloud','CDN, DNS and edge platform','CDN、DNS 与边缘计算平台',false),
  ('Vercel','https://vercel.com','Hosting & Cloud','Frontend cloud platform','前端云部署平台',false),
  ('Netlify','https://www.netlify.com','Hosting & Cloud','Web hosting and automation','网站托管与自动化部署',false),
  ('DigitalOcean','https://www.digitalocean.com','Hosting & Cloud','Simple cloud servers','简洁易用的云服务器',false),
  ('AWS','https://aws.amazon.com','Hosting & Cloud','Amazon cloud services','亚马逊云服务',false),
  ('Google Cloud','https://cloud.google.com','Hosting & Cloud','Google cloud services','Google 云服务',false),
  ('Microsoft Azure','https://azure.microsoft.com','Hosting & Cloud','Microsoft cloud services','微软云服务',false),
  ('Railway','https://railway.app','Hosting & Cloud','Deploy apps instantly','快速部署应用平台',false),
  ('Render','https://render.com','Hosting & Cloud','Cloud app hosting','云端应用托管',false),
  ('Cloudflare Registrar','https://www.cloudflare.com/products/registrar/','Domain & DNS','At-cost domain registration','成本价域名注册',false),
  ('Namecheap','https://www.namecheap.com','Domain & DNS','Affordable domain registrar','实惠的域名注册商',false),
  ('Porkbun','https://porkbun.com','Domain & DNS','Cheap domains with extras','低价域名与附加服务',false),
  ('GoDaddy','https://www.godaddy.com','Domain & DNS','Domains and hosting','域名与主机服务',false),
  ('Squarespace Domains','https://domains.squarespace.com','Domain & DNS','Domain registration','域名注册服务',false),
  ('Google PageSpeed Insights','https://pagespeed.web.dev','Website Testing','Page performance report','页面性能检测报告',false),
  ('Lighthouse','https://developer.chrome.com/docs/lighthouse','Website Testing','Web quality auditing','网页质量审计工具',false),
  ('GTmetrix','https://gtmetrix.com','Website Testing','Site speed analysis','网站速度分析',false),
  ('WebPageTest','https://www.webpagetest.org','Website Testing','Deep performance testing','深度性能测试',false),
  ('BrowserStack','https://www.browserstack.com','Website Testing','Cross browser testing','跨浏览器兼容测试',false),
  ('Can I Use','https://caniuse.com','Website Testing','Browser support tables','浏览器兼容性查询',false),
  ('W3C Validator','https://validator.w3.org','Website Testing','HTML markup validation','HTML 标记校验',false),
  ('Google Search Console','https://search.google.com/search-console','SEO & Analytics','Search performance data','搜索表现数据平台',false),
  ('Google Analytics','https://analytics.google.com','SEO & Analytics','Website analytics','网站数据分析',false),
  ('Bing Webmaster Tools','https://www.bing.com/webmasters','SEO & Analytics','Bing search insights','Bing 搜索数据工具',false),
  ('Ahrefs','https://ahrefs.com','SEO & Analytics','SEO and backlink research','SEO 与外链分析',false),
  ('Semrush','https://www.semrush.com','SEO & Analytics','SEO and marketing suite','SEO 与营销分析套件',false),
  ('Ubersuggest','https://neilpatel.com/ubersuggest/','SEO & Analytics','Keyword research tool','关键词研究工具',false),
  ('SSL Labs','https://www.ssllabs.com/ssltest/','Security','TLS configuration test','TLS 配置检测',false),
  ('VirusTotal','https://www.virustotal.com','Security','File and URL scanning','文件与网址安全扫描',false),
  ('SecurityHeaders','https://securityheaders.com','Security','HTTP header analysis','HTTP 安全头分析',false),
  ('Have I Been Pwned','https://haveibeenpwned.com','Security','Data breach lookup','数据泄露查询',false),
  ('Google Drive','https://drive.google.com','Office & Productivity','Cloud file storage','云端文件存储',false),
  ('Google Docs','https://docs.google.com','Office & Productivity','Online documents','在线文档',false),
  ('Google Sheets','https://sheets.google.com','Office & Productivity','Online spreadsheets','在线表格',false),
  ('Google Calendar','https://calendar.google.com','Office & Productivity','Schedule and events','日程与日历',false),
  ('Microsoft 365','https://www.microsoft365.com','Office & Productivity','Office apps online','在线 Office 套件',false),
  ('OneDrive','https://onedrive.live.com','Office & Productivity','Microsoft cloud storage','微软云存储',false),
  ('Notion','https://www.notion.so','Office & Productivity','Docs, wiki and databases','文档、知识库与数据库',false),
  ('Dropbox','https://www.dropbox.com','Office & Productivity','File sync and sharing','文件同步与共享',false),
  ('Trello','https://trello.com','Office & Productivity','Kanban project boards','看板式项目管理',false),
  ('Slack','https://slack.com','Office & Productivity','Team messaging','团队沟通协作',false),
  ('Zoom','https://zoom.us','Office & Productivity','Video meetings','视频会议',false),
  ('Google','https://www.google.com','Search','World''s largest search engine','全球最大的搜索引擎',false),
  ('Bing','https://www.bing.com','Search','Microsoft search engine','微软搜索引擎',false),
  ('DuckDuckGo','https://duckduckgo.com','Search','Privacy focused search','注重隐私的搜索引擎',false),
  ('Yahoo','https://www.yahoo.com','Search','Search and web portal','搜索与门户网站',false),
  ('Baidu','https://www.baidu.com','Search','Chinese search engine','中文搜索引擎',false),
  ('Google News','https://news.google.com','News','Aggregated news feed','聚合新闻资讯',false),
  ('BBC','https://www.bbc.com/news','News','British news network','英国新闻媒体',false),
  ('CNN','https://www.cnn.com','News','US news network','美国新闻媒体',false),
  ('Reuters','https://www.reuters.com','News','International news agency','国际新闻通讯社',false),
  ('AP News','https://apnews.com','News','Associated Press news','美联社新闻',false),
  ('Amazon','https://www.amazon.com','Shopping','Global online marketplace','全球在线购物平台',false),
  ('eBay','https://www.ebay.com','Shopping','Auctions and marketplace','拍卖与二手交易平台',false),
  ('Walmart','https://www.walmart.com','Shopping','Retail superstore','综合零售商城',false),
  ('Costco','https://www.costco.com','Shopping','Membership warehouse club','会员制仓储式购物',false),
  ('Best Buy','https://www.bestbuy.com','Shopping','Electronics retailer','电子产品零售商',false),
  ('Newegg','https://www.newegg.com','Shopping','Computer hardware store','电脑硬件商城',false),
  ('TinyPNG','https://tinypng.com','Utilities','Smart image compression','智能图片压缩',false),
  ('Squoosh','https://squoosh.app','Utilities','Image compression in browser','浏览器内图片压缩',false),
  ('Remove.bg','https://www.remove.bg','Utilities','Remove image backgrounds','一键去除图片背景',false),
  ('Regex101','https://regex101.com','Utilities','Regex tester and debugger','正则表达式测试与调试',false),
  ('JSONPlaceholder','https://jsonplaceholder.typicode.com','Utilities','Fake REST API for testing','测试用的模拟 REST API',false),
  ('Lorem Ipsum','https://www.lipsum.com','Utilities','Placeholder text generator','占位文本生成器',false)
)
INSERT INTO public.resources (name, url, category_id, description_en, description_zh, icon_url, is_featured, sort_order)
SELECT v.name, v.url, cats.id, v.den, v.dzh,
  'https://www.google.com/s2/favicons?domain=' || v.url || '&sz=128',
  v.feat,
  row_number() OVER (PARTITION BY v.cat ORDER BY v.name)
FROM v JOIN cats ON cats.name_en = v.cat;
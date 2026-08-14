WITH defaults(nm, ord) AS (
  VALUES ('Google',1),('YouTube',2),('Gmail',3),('ChatGPT',4),('Amazon',5),('Netflix',6),
         ('GitHub',7),('Facebook',8),('Supabase',9),('Lovable',10),('Figma',11),('X',12),
         ('LinkedIn',13),('Instagram',14),('Notion',15),('Canva',16),('Cloudflare',17),('WhatsApp Web',18)
)
UPDATE public.resources r
SET is_featured = true, sort_order = d.ord
FROM defaults d
WHERE r.name = d.nm;
import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { ensureAdmin } from './admin-access';
export const getMyToolsBuilderData=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  await ensureAdmin(context);
  const [p,r,s]=await Promise.all([
    context.supabase.from('mytools_sb_products').select('id,category,subcategory,slug,name_zh,name_en,brand,brand_id,model,product_code,sku,description_zh,description_en,short_description_zh,short_description_en,image_url,manufacturer_url,builder_types,usage_tags,specs,list_price,install_fee,monthly_fee,annual_fee,stock_status,stock_quantity,lead_time_days,warranty_months,is_visible,is_sample,sort_order,currency,price_updated_at').eq('is_visible',true).is('deleted_at',null).order('sort_order').limit(1000),
    context.supabase.from('mytools_sb_rules').select('id,rule_code,rule_type,params,severity,message_zh,message_en,is_active,sort_order').eq('is_active',true).order('sort_order'),
    context.supabase.from('mytools_sb_settings').select('currency,tax_rate,default_service_fee,margin_rate,discount_rate,proposal_validity_days,contact_email,contact_phone,disclaimer_zh,disclaimer_en').limit(1).maybeSingle(),
  ]);
  if(p.error||r.error||s.error)throw new Error('产品与兼容规则读取失败 / Builder data unavailable');
  return {products:p.data??[],rules:r.data??[],settings:s.data};
});
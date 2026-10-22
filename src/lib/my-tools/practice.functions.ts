import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { ensureAdmin } from './admin-access';
import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';
type Question = Database['public']['Tables']['mytools_quiz_questions']['Row'];
export type PracticeQuestion = Omit<Question,'correct_answer'|'explanation'|'explanation_en'|'import_batch_id'> & {correct_answer?:string;explanation?:string|null;explanation_en?:string|null};
export const listMyToolsPractice = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context}):Promise<PracticeQuestion[]>=>{
  await ensureAdmin(context);
  const {data,error}=await context.supabase.from('mytools_quiz_questions').select('id,category,question,question_en,option_a,option_a_en,option_b,option_b_en,option_c,option_c_en,option_d,option_d_en,question_type,question_bank_id,image_url,difficulty,sort_order,manual_name,manual_page,manual_chapter,manual_url,official_source,google_keywords,is_active,created_at,updated_at').in('category',['c1','c1_signs']).eq('is_active',true).order('sort_order').limit(1000);
  if(error)throw new Error('题库读取失败 / Question bank unavailable');return data??[];
});
export const checkMyToolsAnswer = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid(),answer:z.enum(['A','B','C','D'])})).handler(async({context,data})=>{
  await ensureAdmin(context);
  const {data:q,error}=await context.supabase.from('mytools_quiz_questions').select('correct_answer,explanation,explanation_en').eq('id',data.id).in('category',['c1','c1_signs']).eq('is_active',true).maybeSingle();
  if(error||!q)throw new Error('题目不可用 / Question unavailable');
  return {correct:q.correct_answer===data.answer,correct_answer:q.correct_answer,explanation:q.explanation,explanation_en:q.explanation_en};
});
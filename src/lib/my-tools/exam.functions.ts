import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import {ensureAdmin} from './admin-access';
import {C1_MODES,c1Rules,drawQuestions,eligibleBankIds,gradeAnswers,type ExamMode} from './exam-policy';
type Context=Parameters<typeof ensureAdmin>[0];
const modeSchema=z.enum(['signs','theory','mock-signs','mock-theory']);
const columns='id,category,question,question_en,option_a,option_a_en,option_b,option_b_en,option_c,option_c_en,option_d,option_d_en,question_type,question_bank_id,image_url';
async function examData(context:Context,mode:ExamMode){
  await ensureAdmin(context);
  const [exams,nodes]=await Promise.all([
    context.supabase.from('mytools_quiz_exams').select('category,title,total_questions,pass_count,time_seconds').eq('is_active',true).in('category',['c1','c1_signs']),
    context.supabase.from('mytools_question_bank_nodes').select('id,parent_id,node_type,name,name_en,legacy_category,is_active,include_in_exam,sort_order').order('sort_order'),
  ]);
  if(exams.error||nodes.error)throw new Error('考试设置读取失败 / Exam settings unavailable');
  const category=mode==='signs'||mode==='mock-signs'?'c1_signs':'c1';
  if(!exams.data?.some(e=>e.category===category))throw new Error('考试未启用 / Exam unavailable');
  const rules=c1Rules(mode,exams.data?.find(e=>e.category===category));
  const eligible=eligibleBankIds(nodes.data??[]);
  return {rules,nodes:nodes.data??[],eligible};
}
export const listC1Exams=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  const data=await examData(context,'signs');
  const {data:questions,error}=await context.supabase.from('mytools_quiz_questions').select('category,question_bank_id').eq('is_active',true).in('category',['c1','c1_signs']).limit(1000);
  if(error)throw new Error('题库读取失败 / Question bank unavailable');
  const eligible=(questions??[]).filter(q=>!q.question_bank_id||data.eligible.has(q.question_bank_id));
  return {modes:C1_MODES,counts:{c1:eligible.filter(q=>q.category==='c1').length,c1_signs:eligible.filter(q=>q.category==='c1_signs').length},banks:data.nodes.filter(n=>n.node_type==='bank'&&data.eligible.has(n.id)).flatMap(n=>{const qs=eligible.filter(q=>q.question_bank_id===n.id);return qs.length?[{id:n.id,name:n.name,name_en:n.name_en,category:qs[0]?.category,count:qs.length}]:[];}),signs:data.rules};
});
export const startC1Exam=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({mode:modeSchema,bankId:z.string().uuid().nullable().default(null)})).handler(async({context,data})=>{
  const {rules,eligible}=await examData(context,data.mode);
  if(data.bankId&&!eligible.has(data.bankId))throw new Error('题库不可用 / Bank unavailable');
  const {data:rows,error}=await context.supabase.from('mytools_quiz_questions').select(columns).eq('category',rules.category).eq('is_active',true).order('sort_order').limit(1000);
  if(error)throw new Error('题库读取失败 / Question bank unavailable');
  const pool=(rows??[]).filter(q=>(!q.question_bank_id||eligible.has(q.question_bank_id))&&(!data.bankId||q.question_bank_id===data.bankId));
  return {rules,questions:drawQuestions(pool,rules.total)};
});
export const submitC1Exam=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({mode:modeSchema,ids:z.array(z.string().uuid()).min(1).max(200).refine(ids=>new Set(ids).size===ids.length),answers:z.record(z.string().uuid(),z.enum(['A','B','C','D']))})).handler(async({context,data})=>{
  const {rules,eligible}=await examData(context,data.mode);
  if(data.ids.length!==rules.total||Object.keys(data.answers).some(id=>!data.ids.includes(id)))throw new Error('试卷不可用 / Invalid exam submission');
  const {data:rows,error}=await context.supabase.from('mytools_quiz_questions').select(`${columns},correct_answer,explanation,explanation_en,official_source,manual_name,manual_chapter,manual_page`).in('id',data.ids).eq('category',rules.category).eq('is_active',true);
  if(error)throw new Error('评分失败 / Grading unavailable');
  const questions=(rows??[]).filter(q=>!q.question_bank_id||eligible.has(q.question_bank_id));
  return gradeAnswers(data.ids,questions,data.answers,rules.pass);
});
export type C1ExamPaper=Awaited<ReturnType<typeof startC1Exam>>;
export type C1ExamGrade=Awaited<ReturnType<typeof submitC1Exam>>;
export type C1ExamQuestion=C1ExamPaper['questions'][number];
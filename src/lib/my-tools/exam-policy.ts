/** Rules ported from the source QuizApp defaults and C1MockExamHub. */
export type ExamMode = 'signs' | 'theory' | 'mock-signs' | 'mock-theory';
export type ExamPick = 'A' | 'B' | 'C' | 'D';
export type ExamRules = { category: 'c1' | 'c1_signs'; title: string; total: number; pass: number; seconds: number };
export const C1_MODES: ExamMode[] = ['signs', 'theory', 'mock-signs', 'mock-theory'];
export function c1Rules(mode: ExamMode, config?: {title:string;total_questions:number;pass_count:number;time_seconds:number}): ExamRules {
  if (mode === 'signs') {
    if (!config || config.total_questions < 1 || config.pass_count > config.total_questions || config.time_seconds < 0) throw new Error('考试设置不可用 / Exam settings unavailable');
    return {category:'c1_signs',title:config.title,total:config.total_questions,pass:config.pass_count,seconds:config.time_seconds};
  }
  if (mode === 'mock-signs') return {category:'c1_signs',title:'小型车 C1 · 图标模拟考试',total:12,pass:10,seconds:1200};
  return {category:'c1',title:'California DMV 驾照模拟考试',total:36,pass:30,seconds:3600};
}
export function drawQuestions<T extends {id:string}>(rows:T[], count:number, random:()=>number=Math.random):T[] {
  if(rows.length<count) throw new Error('所选题库题目不足 / Not enough eligible questions');
  const pool=[...rows];
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(random()*(i+1));const a=pool[i];const b=pool[j];if(a&&b){pool[i]=b;pool[j]=a;}}
  return pool.slice(0,count);
}
export function eligibleBankIds(nodes:{id:string;parent_id:string|null;is_active:boolean;include_in_exam:boolean}[]):Set<string> {
  const byId=new Map(nodes.map(n=>[n.id,n]));
  return new Set(nodes.filter(n=>{let current:typeof n|undefined=n;const visited=new Set<string>();while(current){if(visited.has(current.id)||!current.is_active||!current.include_in_exam)return false;visited.add(current.id);if(!current.parent_id)return true;current=byId.get(current.parent_id);if(!current)return false;}return true;}).map(n=>n.id));
}
export function gradeAnswers<T extends {id:string;correct_answer:string}>(ids:string[],rows:T[],answers:Record<string,ExamPick>,pass:number){
  if(new Set(ids).size!==ids.length)throw new Error('Duplicate question IDs');
  const byId=new Map(rows.map(q=>[q.id,q]));
  const results=ids.map(id=>{const q=byId.get(id);if(!q)throw new Error('题目不可用 / Question unavailable');const picked=answers[id]??null;return {...q,picked,is_correct:picked===q.correct_answer};});
  const correct=results.filter(q=>q.is_correct).length;
  return {total:ids.length,correct,wrong:ids.length-correct,unanswered:results.filter(q=>!q.picked).length,passed:correct>=pass,results};
}
export function remainingSeconds(deadline:number|null,now:number):number|null{return deadline===null?null:Math.max(0,Math.ceil((deadline-now)/1000));}

import {useCallback,useEffect,useRef,useState} from 'react';
import {Link} from '@tanstack/react-router';
import {useQuery} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {ArrowLeft,ArrowRight,CheckCircle2,Clock,FileCheck2,RotateCcw,XCircle} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Label} from '@/components/ui/label';
import {useIsAdmin,useSession} from '@/hooks/use-auth';
import {useLanguage} from '@/i18n';
import {listC1Exams,startC1Exam,submitC1Exam,type C1ExamPaper,type C1ExamGrade,type C1ExamQuestion} from '@/lib/my-tools/exam.functions';
import {c1Rules,remainingSeconds,type ExamMode,type ExamPick} from '@/lib/my-tools/exam-policy';
import {ExamOptionList} from './ExamOptionList';
import {cn} from '@/lib/utils';

export function C1Exam({initialMode='signs'}:{initialMode?:'signs'|'theory'|'hub'}){
  const {language}=useLanguage();const zh=language==='zh-CN';
  const session=useSession();const admin=useIsAdmin();
  const [mode,setMode]=useState<ExamMode>(initialMode==='theory'?'theory':'signs');
  const [hub,setHub]=useState(initialMode==='hub');const [bankId,setBankId]=useState('');
  const list=useServerFn(listC1Exams);const start=useServerFn(startC1Exam);const submit=useServerFn(submitC1Exam);
  const config=useQuery({queryKey:['my-tools','c1-exams'],queryFn:()=>list(),enabled:!!session.data&&admin.data,retry:false});
  const [paper,setPaper]=useState<C1ExamPaper|null>(null);const [answers,setAnswers]=useState<Record<string,ExamPick>>({});
  const [index,setIndex]=useState(0);const [grade,setGrade]=useState<C1ExamGrade|null>(null);const [wrongOnly,setWrongOnly]=useState(false);
  const [deadline,setDeadline]=useState<number|null>(null);const [left,setLeft]=useState<number|null>(null);
  const [busy,setBusy]=useState(false);const [error,setError]=useState<string|null>(null);const [confirm,setConfirm]=useState(false);const [timedOut,setTimedOut]=useState(false);
  const inFlight=useRef(false);const autoAttempted=useRef(false);const liveAnswers=useRef(answers);liveAnswers.current=answers;
  const finish=useCallback(async(timeout=false)=>{
    if(!paper||inFlight.current||grade)return;
    inFlight.current=true;setBusy(true);setError(null);setConfirm(false);
    try{const result=await submit({data:{mode,ids:paper.questions.map(q=>q.id),answers:liveAnswers.current}});setGrade(result);setIndex(0);setWrongOnly(false);setTimedOut(timeout);}
    catch(e){setError(e instanceof Error?e.message:(zh?'交卷失败，请重试':'Submission failed. Please retry.'));}
    finally{inFlight.current=false;setBusy(false);}
  },[paper,grade,submit,mode,zh]);
  useEffect(()=>{
    if(!paper||grade||deadline===null)return;
    const tick=()=>{const remaining=remainingSeconds(deadline,Date.now());setLeft(remaining);if(remaining===0&&!autoAttempted.current){autoAttempted.current=true;void finish(true);}};
    tick();const timer=window.setInterval(tick,1000);return ()=>window.clearInterval(timer);
  },[paper,grade,deadline,finish]);
  useEffect(()=>{if(!paper||grade)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();};window.addEventListener('beforeunload',warn);return ()=>window.removeEventListener('beforeunload',warn);},[paper,grade]);
  if(session.isLoading||admin.isLoading)return <p className="p-6 text-sm text-muted-foreground">{zh?'正在核对登录状态…':'Checking sign-in…'}</p>;
  if(!session.data)return <div className="mx-auto max-w-lg space-y-4 py-10"><h2 className="text-xl font-semibold">{zh?'C1 驾照考试':'C1 driving exam'}</h2><p className="text-sm text-muted-foreground">{zh?'请先登录参加考试。':'Sign in to take the exam.'}</p><Button asChild><Link to="/login" search={{returnTo:'/my-tools/c1-exam'}}>{zh?'登录':'Sign in'}</Link></Button></div>;
  if(!admin.data)return <p role="status" className="p-6 text-sm text-muted-foreground">{zh?'当前题库权限尚未向普通登录用户开放；需确认最小权限方案后启用。':'Exam access for ordinary signed-in users awaits approval. Existing permissions are unchanged.'}</p>;
  if(config.isLoading)return <p className="p-6 text-sm text-muted-foreground">{zh?'正在读取考试设置与真实题库…':'Loading exam settings and question banks…'}</p>;
  if(config.error)return <div role="alert" className="space-y-3 p-6 text-sm text-destructive"><p>{config.error.message}</p><Button variant="outline" onClick={()=>void config.refetch()}><RotateCcw/>{zh?'重试':'Retry'}</Button></div>;
  const reset=()=>{setPaper(null);setGrade(null);setAnswers({});setIndex(0);setDeadline(null);setLeft(null);setError(null);setConfirm(false);autoAttempted.current=false;};
  if(hub)return <div className="mx-auto max-w-xl space-y-6 py-6"><h2 className="text-xl font-semibold">{zh?'DMV 小型车 C1 模拟考试':'DMV C1 mock exam'}</h2>{(['mock-theory','mock-signs'] as const).map(m=><Button key={m} variant="outline" className="h-auto w-full justify-start gap-4 whitespace-normal p-5 text-left" onClick={()=>{setMode(m);setHub(false);setBankId('');}}><span className="text-2xl">{m==='mock-signs'?'🚸':'🚗'}</span><span><span className="block font-medium">{m==='mock-signs'?(zh?'驾驶员图标考试':'Road sign test'):(zh?'驾驶员理论考试':'Theory test')}</span><span className="mt-1 block text-sm text-muted-foreground">{c1Rules(m).total} {zh?'题':'questions'} · {c1Rules(m).seconds/60} {zh?'分钟':'minutes'}</span></span></Button>)}</div>;
  const rules=paper?.rules??(mode==='signs'?config.data?.signs:c1Rules(mode));
  if(!rules)return null;
  if(!paper){
    const banks=config.data?.banks.filter(b=>b.category===rules.category)??[];
    const allCount=config.data?.counts[rules.category]??0;
    const count=bankId?(banks.find(b=>b.id===bankId)?.count??0):allCount;
    return <div className="mx-auto max-w-2xl space-y-6 py-6">
      <div className="space-y-2"><h2 className="text-xl font-semibold">{rules.title}</h2><p className="text-sm text-muted-foreground">{rules.total} {zh?'题':'questions'} · {rules.pass} {zh?'题通过':'correct to pass'} · {rules.seconds?`${rules.seconds/60} ${zh?'分钟':'minutes'}`:(zh?'不限时':'Untimed')}</p></div>
      <div className="space-y-2"><Label htmlFor="c1-bank">{zh?'考试题库':'Question bank'}</Label><select id="c1-bank" value={bankId} onChange={e=>setBankId(e.target.value)} disabled={busy} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">{zh?'全部允许参加考试的题库':'All eligible banks'} ({allCount})</option>{banks.map(b=><option key={b.id} value={b.id}>{zh?b.name:(b.name_en??b.name)} ({b.count})</option>)}</select></div>
      <p className="text-sm text-muted-foreground">{zh?'本次成绩仅在当前窗口中保留，关闭或刷新后不会保存。':'Results are not saved after closing or refreshing this window.'}</p>
      {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-2"><Button disabled={busy||count<rules.total} onClick={async()=>{if(inFlight.current)return;inFlight.current=true;setBusy(true);setError(null);try{const next=await start({data:{mode,bankId:bankId||null}});setPaper(next);setAnswers({});setIndex(0);setGrade(null);const end=next.rules.seconds>0?Date.now()+next.rules.seconds*1000:null;setDeadline(end);setLeft(next.rules.seconds||null);autoAttempted.current=false;}catch(e){setError(e instanceof Error?e.message:'考试加载失败');}finally{inFlight.current=false;setBusy(false);}}}><FileCheck2/>{busy?(zh?'正在抽题…':'Drawing questions…'):(zh?'开始考试':'Start exam')}</Button>{initialMode==='hub'&&<Button variant="outline" onClick={()=>setHub(true)}><ArrowLeft/>{zh?'返回考试选择':'Back to exam selection'}</Button>}</div>
      {count<rules.total&&<p role="status" className="text-sm text-destructive">{zh?'所选题库题目不足。':'The selected bank has too few questions.'}</p>}
    </div>;
  }
  const reviewing=grade!==null;const questions=grade?(wrongOnly?grade.results.filter(q=>!q.is_correct):grade.results):paper.questions;
  const q=questions[index];const result=grade?.results.find(r=>r.id===q?.id);
  const selected=q?(result?.picked??answers[q.id]??null):null;
  const expired=!reviewing&&left===0;
  return <div className="mx-auto max-w-3xl space-y-5 py-2" aria-busy={busy}>
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4"><div><h2 className="text-lg font-semibold">{rules.title}</h2><p className="mt-1 text-sm text-muted-foreground">{reviewing?(zh?'考试结果':'Exam result'):`${zh?'已答':'Answered'} ${Object.keys(answers).length} / ${paper.questions.length}`}</p></div>{!reviewing&&<div role="timer" aria-label={zh?'考试剩余时间':'Time remaining'} className={cn('flex items-center gap-2 text-lg font-medium tabular-nums',expired?'text-destructive':'text-foreground')}><Clock className="size-4"/>{left===null?(zh?'不限时':'Untimed'):`${String(Math.floor(left/60)).padStart(2,'0')}:${String(left%60).padStart(2,'0')}`}</div>}</header>
    {grade&&<section aria-label={zh?'考试成绩':'Exam score'} className="space-y-3 border-b border-border pb-5"><div className={cn('flex items-center gap-2 text-xl font-semibold',grade.passed?'text-primary':'text-destructive')}>{grade.passed?<CheckCircle2/>:<XCircle/>}{grade.passed?(zh?'通过':'Passed'):(zh?'未通过':'Not passed')} · {grade.correct} / {grade.total}</div><p className="text-sm text-muted-foreground">{zh?`答对 ${grade.correct} · 错误 ${grade.wrong}（含未答 ${grade.unanswered}） · 通过线 ${rules.pass}`:`Correct ${grade.correct} · Wrong ${grade.wrong} (unanswered ${grade.unanswered}) · Pass mark ${rules.pass}`}</p>{timedOut&&<p className="text-sm">{zh?'时间已到，已自动交卷。':'Time expired. The exam was submitted automatically.'}</p>}<p className="text-sm text-muted-foreground">{zh?'本次成绩未保存，关闭或刷新后将丢失。':'This result is not saved and will be lost on close or refresh.'}</p><div className="flex flex-wrap gap-2"><Button variant={wrongOnly?'outline':'secondary'} size="sm" onClick={()=>{setWrongOnly(false);setIndex(0);}}>{zh?'全部题目':'All questions'}</Button><Button variant={wrongOnly?'secondary':'outline'} size="sm" onClick={()=>{setWrongOnly(true);setIndex(0);}}>{zh?'错题查看':'Wrong answers'} ({grade.wrong})</Button><Button variant="outline" size="sm" onClick={reset}><RotateCcw/>{zh?'重新考试':'New exam'}</Button></div></section>}
    {error&&<div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-destructive"><p>{error}</p><Button variant="outline" size="sm" disabled={busy} onClick={()=>void finish(expired)}>{zh?'重试交卷':'Retry submission'}</Button></div>}
    {q?<section className="space-y-5"><div className="flex items-baseline gap-3"><span className="text-xl font-semibold tabular-nums">{index+1}.</span><div className="min-w-0"><h3 className="whitespace-pre-wrap text-base font-medium leading-relaxed">{q.question}</h3>{q.question_en&&<p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{q.question_en}</p>}</div></div>{q.image_url&&<img src={q.image_url} alt={zh?'题目配图':'Question illustration'} className="mx-auto max-h-64 max-w-full rounded-md object-contain"/>}<ExamOptionList options={questionOptions(q)} selected={selected} readOnly={reviewing||busy||expired} onSelect={pick=>{if(!reviewing&&!busy&&!expired){setAnswers(a=>({...a,[q.id]:pick}));}}} stateFor={key=>reviewing&&result?(key===result.correct_answer?'correct':key===result.picked?'wrong':'neutral'):'neutral'}/>{result&&<div className="space-y-2 rounded-md border border-border bg-muted p-4 text-sm"><p className="font-medium">{zh?'正确答案':'Correct answer'}: {result.correct_answer} · {zh?'你的答案':'Your answer'}: {result.picked??(zh?'未答':'Unanswered')}</p>{result.explanation&&<p className="whitespace-pre-wrap leading-relaxed">{result.explanation}</p>}{result.explanation_en&&<p className="whitespace-pre-wrap text-muted-foreground">{result.explanation_en}</p>}{result.official_source&&<p className="text-xs text-muted-foreground">{result.official_source}</p>}</div>}</section>:<p className="py-6 text-sm text-muted-foreground">{zh?'没有错题。':'No wrong answers.'}</p>}
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><div className="flex gap-2"><Button variant="outline" disabled={index===0||busy} onClick={()=>setIndex(i=>Math.max(0,i-1))}><ArrowLeft/>{zh?'上一题':'Previous'}</Button><Button variant="outline" disabled={index>=questions.length-1||busy||!questions.length} onClick={()=>setIndex(i=>Math.min(questions.length-1,i+1))}>{zh?'下一题':'Next'}<ArrowRight/></Button></div>{!reviewing&&<Button disabled={busy} onClick={()=>{if(Object.keys(answers).length<paper.questions.length&&!expired)setConfirm(true);else void finish(expired);}}><FileCheck2/>{busy?(zh?'正在评分…':'Grading…'):(zh?'提交试卷':'Submit exam')}</Button>}</div>
    {confirm&&<div role="alertdialog" aria-labelledby="c1-confirm" className="space-y-3 rounded-md border border-border bg-muted p-4"><h3 id="c1-confirm" className="font-medium">{zh?`还有 ${paper.questions.length-Object.keys(answers).length} 题未作答。确认交卷？`:`${paper.questions.length-Object.keys(answers).length} unanswered questions. Submit anyway?`}</h3><div className="flex gap-2"><Button variant="outline" onClick={()=>setConfirm(false)}>{zh?'继续答题':'Continue exam'}</Button><Button onClick={()=>void finish(expired)}>{zh?'确认交卷':'Confirm submission'}</Button></div></div>}
    <nav aria-label={zh?'题号导航':'Question navigation'} className="grid grid-cols-5 gap-2 sm:grid-cols-10">{questions.map((item,i)=><Button key={item.id} variant="outline" aria-label={`${zh?'跳到第':'Go to question '}${i+1}${zh?'题':''}`} aria-current={i===index?'step':undefined} disabled={busy} className={cn('h-9 min-w-0 px-0 tabular-nums',i===index?'border-primary bg-accent text-primary':answers[item.id]?'bg-muted':'')} onClick={()=>setIndex(i)}>{i+1}</Button>)}</nav>
  </div>;
}
function questionOptions(q:C1ExamQuestion){return ([{key:'A' as const,text:q.option_a,textEn:q.option_a_en},{key:'B' as const,text:q.option_b,textEn:q.option_b_en},{key:'C' as const,text:q.option_c,textEn:q.option_c_en},{key:'D' as const,text:q.option_d,textEn:q.option_d_en}]).filter(o=>o.text?.trim());}
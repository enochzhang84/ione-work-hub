import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Button } from '@/components/ui/button';
import { useIsAdmin } from '@/hooks/use-auth';
import { listMyToolsPractice, checkMyToolsAnswer } from '@/lib/my-tools/practice.functions';
import { PracticeView } from './PracticeView';
import { toast } from 'sonner';
type Pick='A'|'B'|'C'|'D';
export function C1Practice(){
  const admin=useIsAdmin();const list=useServerFn(listMyToolsPractice);const check=useServerFn(checkMyToolsAnswer);
  const bank=useQuery({queryKey:['my-tools','c1-practice'],enabled:admin.data,queryFn:()=>list(),staleTime:60000,retry:false});
  const [index,setIndex]=useState(0);const [answers,setAnswers]=useState<Record<string,Pick>>({});const [results,setResults]=useState<Record<string,Awaited<ReturnType<typeof check>>>>({});const [favorites,setFavorites]=useState<Record<string,true>>({});const [wrong,setWrong]=useState<Record<string,true>>({});const [busy,setBusy]=useState(false);const [ended,setEnded]=useState(false);
  if(admin.isLoading||bank.isLoading)return <p className="p-8 text-sm text-muted-foreground">正在读取真实题库…</p>;
  if(!admin.data)return <p className="p-8 text-sm text-muted-foreground">题库当前仅管理员可读；未调整原有权限。</p>;
  if(bank.error)return <p role="alert" className="p-8 text-sm text-destructive">{bank.error.message}</p>;
  const questions=(bank.data??[]).map(q=>({...q,...results[q.id]}));const item=questions[index];
  if(!item)return <p className="p-8 text-sm text-muted-foreground">没有可用 C1 题目。</p>;
  const toggle=(state:Record<string,true>,id:string)=>{const next={...state};if(next[id])delete next[id];else next[id]=true;return next;};
  if(ended)return <div className="p-8"><h2 className="text-lg font-semibold">练习结束</h2><p className="mt-3 text-sm">已答 {Object.keys(results).length} / {questions.length} · 答对 {Object.values(results).filter(r=>r.correct).length}</p><Button className="mt-4" onClick={()=>setEnded(false)}>继续练习</Button></div>;
  return <div aria-busy={busy} className={busy?'pointer-events-none opacity-70':''}><PracticeView item={item} index={index} total={questions.length} questions={questions} answers={answers} favorites={favorites} wrongBook={wrong} onPick={async(answer)=>{if(busy)return;setBusy(true);try{const result=await check({data:{id:item.id,answer}});setAnswers(a=>({...a,[item.id]:answer}));setResults(r=>({...r,[item.id]:result}));if(!result.correct)setWrong(r=>({...r,[item.id]:true}));}catch(e){toast.error(e instanceof Error?e.message:'核对失败');}finally{setBusy(false);}}} onGoTo={i=>setIndex(Math.max(0,Math.min(questions.length-1,i)))} onToggleFavorite={()=>setFavorites(f=>toggle(f,item.id))} onToggleWrong={()=>setWrong(f=>toggle(f,item.id))} onReset={()=>{setAnswers(a=>{const n={...a};delete n[item.id];return n;});setResults(r=>{const n={...r};delete n[item.id];return n;});}} onExit={()=>setEnded(true)}/></div>;
}
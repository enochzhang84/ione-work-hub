import {createFileRoute,Link} from '@tanstack/react-router';
import {Button} from '@/components/ui/button';
import {C1Exam} from '@/components/my-tools/runtime/C1Exam';
import {examEntryMode} from '@/lib/my-tools/exam-entry';
export const Route=createFileRoute('/my-tools_/c1-exam')({
  validateSearch:(s:{mode?:unknown}):{mode?:'signs'|'theory'|'hub'}=>({mode:examEntryMode(s.mode)}),
  head:()=>({meta:[{title:'C1 Driving Exam — ioneApps My Tools'},{name:'description',content:'Sign in to take a C1 driving exam with real migrated questions, a countdown and server-checked results.'},{property:'og:title',content:'C1 Driving Exam — ioneApps My Tools'},{property:'og:description',content:'C1 question-bank selection, timed answering and result review for authorized signed-in candidates.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),
  component:ExamPage,
});
function ExamPage(){const {mode}=Route.useSearch();return <main className="mx-auto max-w-4xl p-4"><Button asChild variant="ghost" className="mb-3"><Link to="/my-tools">← 我的工具 / My Tools</Link></Button><C1Exam initialMode={mode??'signs'}/></main>;}
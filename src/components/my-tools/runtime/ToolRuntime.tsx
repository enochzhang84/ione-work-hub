import { lazy, Suspense } from 'react';
import type { RuntimeKind } from './resolve';
import type { ImageKind } from './ImageTool';
import type { PdfKind } from './PdfTool';

const Converter = lazy(() => import('./UnitConverter').then(m => ({ default: m.UnitConverterByKey })));
const Calculator = lazy(() => import('./Calculator').then(m => ({ default: m.CalculatorByKey })));
const Text = lazy(() => import('./TextTool').then(m => ({ default: m.TextToolByKey })));
const Dev = lazy(() => import('./DevTool').then(m => ({ default: m.DevToolByKey })));
const Time = lazy(() => import('./TimeTool').then(m => ({ default: m.TimeToolByKey })));
const Simple = lazy(() => import('./SimpleTool').then(m => ({ default: m.SimpleToolByKey })));
const FileHash = lazy(() => import('./FileHashTool').then(m => ({ default: m.FileHashTool })));
const Image = lazy(() => import('./ImageTool').then(m => ({default:m.ImageTool})));
const Pdf = lazy(() => import('./PdfTool').then(m => ({default:m.PdfTool})));
const Currency = lazy(() => import('./CurrencyConverter').then(m => ({default:m.CurrencyToolByKey})));
const BibleCUV = lazy(() => import('./BibleCUV').then(m => ({default:m.BibleCUV})));
const BibleCUNP = lazy(() => import('./BibleCUNP').then(m => ({default:m.BibleCUNP})));
const BibleKJV = lazy(() => import('./BibleKJV').then(m => ({default:m.BibleKJV})));
const Automotive = lazy(() => import('./AutomotiveHub').then(m => ({default:m.AutomotiveHub})));
const C1Practice = lazy(() => import('./C1Practice').then(m => ({default:m.C1Practice})));
const C1Exam = lazy(() => import('./C1Exam').then(m => ({default:m.C1Exam})));
const UserAgent = lazy(() => import('./UserAgentTool').then(m => ({default:m.UserAgentTool})));
const NetworkLookup = lazy(() => import('./NetworkLookup').then(m => ({default:m.NetworkLookup})));

export function ToolRuntime({ kind, toolKey }: { kind: RuntimeKind; toolKey: string }) {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-muted-foreground">…</div>}>
      {kind === 'converter' && <Converter configKey={toolKey} />}
      {kind === 'calculator' && <Calculator configKey={toolKey} />}
      {kind === 'text' && <Text toolKey={toolKey} />}
      {kind === 'dev' && <Dev toolKey={toolKey} />}
      {kind === 'time' && <Time toolKey={toolKey} />}
      {kind === 'simple' && <Simple toolKey={toolKey} />}
      {kind === 'file-hash' && <FileHash />}
      {kind === 'image' && <Image kind={toolKey as ImageKind} />}
      {kind === 'pdf' && <Pdf kind={toolKey as PdfKind} />}
      {kind === 'currency' && <Currency toolKey={toolKey} />}
      {kind === 'bible-cuv' && <BibleCUV />}
      {kind === 'bible-cunp' && <BibleCUNP />}
      {kind === 'bible-kjv' && <BibleKJV />}
      {kind === 'automotive' && <Automotive />}
      {kind === 'c1-practice' && <C1Practice />}
      {kind === 'c1-exam' && <C1Exam initialMode={toolKey==='hub'?'hub':toolKey==='theory'?'theory':'signs'} />}
      {kind === 'useragent' && <UserAgent />}
      {kind === 'network-lookup' && <NetworkLookup toolKey={toolKey} />}
    </Suspense>
  );
}

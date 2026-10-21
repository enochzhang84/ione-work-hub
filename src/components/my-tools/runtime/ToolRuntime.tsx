import { lazy, Suspense } from 'react';
import type { RuntimeKind } from './resolve';

const Converter = lazy(() => import('./UnitConverter').then(m => ({ default: m.UnitConverterByKey })));
const Calculator = lazy(() => import('./Calculator').then(m => ({ default: m.CalculatorByKey })));
const Text = lazy(() => import('./TextTool').then(m => ({ default: m.TextToolByKey })));
const Dev = lazy(() => import('./DevTool').then(m => ({ default: m.DevToolByKey })));
const Time = lazy(() => import('./TimeTool').then(m => ({ default: m.TimeToolByKey })));
const Simple = lazy(() => import('./SimpleTool').then(m => ({ default: m.SimpleToolByKey })));
const FileHash = lazy(() => import('./FileHashTool').then(m => ({ default: m.FileHashTool })));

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
    </Suspense>
  );
}

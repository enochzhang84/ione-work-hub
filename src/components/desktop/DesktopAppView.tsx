import { lazy, Suspense } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { getMyToolsCatalog } from '@/lib/my-tools/catalog.functions';
import { useSession } from '@/hooks/use-auth';
import { useLanguage } from '@/i18n';
import { MyToolsRuntime } from '@/components/my-tools/MyToolsRuntime';
import type { DesktopWindow } from '@/lib/desktop/window-policy';

const AI = lazy(() => import('@/components/apps/AiAssistant').then(m => ({ default: m.AiPage })));
const Tools = lazy(() => import('@/components/apps/AllTools').then(m => ({ default: m.AllTools })));
const Data = lazy(() => import('@/components/apps/MyData').then(m => ({ default: m.MyDataPage })));
const Templates = lazy(() => import('@/components/apps/Templates').then(m => ({ default: m.TemplatesPage })));
const Tool = lazy(() => import('@/components/apps/WorkspaceTool').then(m => ({ default: m.WorkspaceTool })));
const PhotoHome = lazy(() => import('@/components/apps/PhotoWallHome').then(m => ({ default: m.PhotoWallHome })));
const PhotoEditor = lazy(() => import('@/components/apps/PhotoWallEditor').then(m => ({ default: m.PhotoWallEditor })));
const PC = lazy(() => import('@/components/my-tools/runtime/PcBuilder').then(m => ({ default: m.PcBuilder })));
const NAS = lazy(() => import('@/components/my-tools/runtime/NasBuilder').then(m => ({ default: m.NasBuilder })));
const Network = lazy(() => import('@/components/my-tools/runtime/NetworkBuilder').then(m => ({ default: m.NetworkBuilder })));
const Practice = lazy(() => import('@/components/my-tools/runtime/C1Practice').then(m => ({ default: m.C1Practice })));
const Exam = lazy(() => import('@/components/my-tools/runtime/C1Exam').then(m => ({ default: m.C1Exam })));

function CatalogTool({ id }: { id: string }) {
  const { data: session } = useSession(); const { language } = useLanguage();
  const fn = useServerFn(getMyToolsCatalog);
  const q = useQuery({ queryKey: ['my-tools', 'public-catalog', session?.user.id], queryFn: () => fn(), enabled: !!session?.user.id, staleTime: 60_000 });
  const item = q.data?.items.find(i => i.id === id);
  if (q.isLoading) return <p className="p-6 text-sm text-muted-foreground">…</p>;
  if (q.error) return <p role="alert" className="p-6 text-sm text-destructive">{q.error.message}</p>;
  if (!item) return <p role="status" className="p-6 text-sm text-muted-foreground">{language === 'zh-CN' ? '当前工具不可用，原记录已保留。' : 'This tool is unavailable. Original records are preserved.'}</p>;
  return <div className="p-4"><MyToolsRuntime item={item} zh={language === 'zh-CN'} /></div>;
}

export function DesktopAppView({ state }: { state: DesktopWindow }) {
  const search = new URLSearchParams(state.route?.split('?')[1]?.split('#')[0] ?? '');
  const photoId = state.route?.match(/^\/app\/tools\/photo-wall\/([^/?#]+)/)?.[1];
  return <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">…</p>}>
    {state.appId === 'ai' && <AI embedded />}
    {state.appId === 'tools' && <div className="p-5"><Tools category={search.get('category') ?? undefined} /></div>}
    {state.appId === 'data' && <div className="p-5"><Data kind={search.get('kind') ?? undefined} /></div>}
    {state.appId === 'templates' && <div className="p-5"><Templates /></div>}
    {state.appId.startsWith('tool:') && <div className="p-5"><Tool slug={state.appId.slice(5)} /></div>}
    {state.appId.startsWith('mytool:') && <CatalogTool id={state.appId.slice(7)} />}
    {state.appId === 'photo-wall' && (photoId ? <PhotoEditor key={photoId} id={photoId} embedded /> : <div className="p-5"><PhotoHome /></div>)}
    {state.appId === 'pc-builder' && <PC />}
    {state.appId === 'nas-builder' && <NAS />}
    {state.appId === 'network-builder' && <Network />}
    {state.appId === 'c1-practice' && <Practice />}
    {state.appId === 'c1-exam' && <Exam key={search.get('mode') ?? 'signs'} initialMode={search.get('mode') === 'theory' ? 'theory' : search.get('mode') === 'hub' ? 'hub' : 'signs'} />}
  </Suspense>;
}
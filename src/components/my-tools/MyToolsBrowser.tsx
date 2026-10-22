import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { ArrowLeft, Search, Clock } from 'lucide-react';
import { getMyToolsCatalog } from '@/lib/my-tools/catalog.functions';
import type { PublicItem } from '@/lib/my-tools/catalog-policy';
import { MyToolsRuntime } from './MyToolsRuntime';
import { resolveTool } from './runtime/resolve';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/i18n';
import { Link, useRouterState } from '@tanstack/react-router';
import { useIsAdmin, useSession } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';
import { sourceFor } from '@/hooks/use-dock';
import { DockItemMenu } from '@/components/desktop/DockItemMenu';
import { useAppLauncher } from '@/hooks/use-app-launcher';

export const myToolsCatalogKey = ['my-tools', 'public-catalog'] as const;

export function MyToolsBrowser({ dockSelection }: { dockSelection?: {id:string;serial:number}|null } = {}) {
  const launcher = useAppLauncher();
  const { language } = useLanguage();
  const zh = language === 'zh-CN';
  const searchStr=useRouterState({select:s=>s.location.searchStr});
  const {data:admin=false}=useIsAdmin();
  const {data:session}=useSession();
  const fetchCatalog = useServerFn(getMyToolsCatalog);
  const q = useQuery({ queryKey: [...myToolsCatalogKey,session?.user.id], queryFn: () => fetchCatalog(), staleTime: 60_000,enabled:!!session?.user.id });
  const [cat, setCat] = useState<string | null>(null);
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState<PublicItem | null>(null);
  const [group, setGroup] = useState<PublicItem | null>(null);

  const data = q.data;
  const activeCat = cat ?? data?.categories[0]?.id ?? null;
  const children = useMemo(() => {
    const m = new Map<string, PublicItem[]>();
    for (const i of data?.items ?? []) if (i.parent_id) m.set(i.parent_id, [...(m.get(i.parent_id) ?? []), i]);
    return m;
  }, [data]);
  const list = useMemo(() => {
    const items = data?.items ?? [];
    const s = term.trim().toLowerCase();
    if (s) return items.filter(i => [i.title, i.subtitle, i.description].some(v => v?.toLowerCase().includes(s)));
    if (group) return children.get(group.id) ?? [];
    return items.filter(i => !i.parent_id && i.category_id === activeCat);
  }, [data, term, activeCat, group, children]);
  useEffect(()=>{
    const id=dockSelection?.id??new URLSearchParams(searchStr).get('dockItem');
    if(!id||!data)return;
    const item=data.items.find(i=>i.id===id);if(!item)return;
    setCat(item.category_id);setTerm('');
    if(children.get(item.id)?.length){setGroup(item);setOpen(null);}else{setOpen(item);setGroup(null);}
  },[dockSelection?.id,dockSelection?.serial,searchStr,data,children]);

  if (q.isLoading) return <div className="py-24 text-center text-sm text-muted-foreground">{zh ? '正在加载工具…' : 'Loading tools…'}</div>;
  if (q.error) return <div className="py-24 text-center text-sm text-destructive">{(q.error as Error).message}</div>;
  if (!data || data.categories.length === 0)
    return <div className="py-24 text-center text-sm text-muted-foreground">{zh ? '还没有可用的工具数据。' : 'No tool data is available yet.'}</div>;

  if (open) return <ToolView item={open} zh={zh} onBack={() => setOpen(null)} />;

  const run = (i: PublicItem) => {
    if (!launcher) { setOpen(i); return; }
    const r=resolveTool(i.link_url,i.external_url);
    if(r.type==='route'||r.type==='external') { launcher.launchRoute(r.url,{name:i.title,icon:i.icon});return; }
    launcher.launch({...sourceFor('mytool',i.id,null),name:i.title,icon:i.icon,route:'/my-tools',launchMode:'mytool',windowApp:`mytool:${i.id}`,selectionId:i.id});
  };
  const pick = (i: PublicItem) => children.get(i.id)?.length ? (setGroup(i),setTerm('')) : run(i);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="relative border-b border-border p-3">
        <Search className="pointer-events-none absolute left-6 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={term} onChange={e => setTerm(e.target.value)} placeholder={zh ? '搜索工具' : 'Search tools'} className="h-10 rounded-full pl-10" aria-label={zh ? '搜索工具' : 'Search tools'} />
      </div>
      {admin&&<div className="flex flex-wrap gap-2 border-b border-border px-3 py-2"><Button asChild variant="outline" size="sm"><Link to="/my-tools/c1-practice">{zh?'C1 题库练习':'C1 practice'}</Link></Button><Button asChild variant="outline" size="sm"><Link to="/my-tools/pc-builder">{zh?'电脑装机配置器':'PC builder'}</Link></Button><Button asChild variant="outline" size="sm"><Link to="/my-tools/nas-builder">{zh?'NAS 配置器':'NAS builder'}</Link></Button><Button asChild variant="outline" size="sm"><Link to="/my-tools/network-builder">{zh?'家庭网络规划器':'Network planner'}</Link></Button></div>}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-border p-2 md:w-56 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r">
          {data.categories.map(c => (
            <Button variant="ghost" key={c.id} type="button" onClick={() => { setCat(c.id); setGroup(null); setTerm(''); }}
              className={cn('flex h-auto shrink-0 justify-start items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent', activeCat === c.id && !term && 'bg-accent font-medium')}>
              <span>{c.icon}</span><span className="truncate">{c.title}</span>
            </Button>
          ))}
        </nav>
        <section className="min-h-0 flex-1 overflow-y-auto p-4">
          {group && !term && (
            <div className="mb-3 flex flex-wrap items-center gap-2"><Button variant="ghost" size="sm" onClick={() => setGroup(null)}><ArrowLeft className="size-4" />{group.title}</Button>{['runtime','route','external'].includes(resolveTool(group.link_url,group.external_url).type)&&<Button variant="outline" size="sm" onClick={()=>run(group)}>{zh?'打开工具':'Run tool'}</Button>}</div>
          )}
          {list.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">{zh ? '没有找到工具' : 'No tools found'}</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {list.map(i => {
                const isGroup=Boolean(children.get(i.id)?.length);
                const target={...sourceFor('mytool',i.id,null),name:i.title,icon:i.icon,route:'/my-tools',launchMode:'mytool' as const,windowApp:isGroup?'my-tools' as const:`mytool:${i.id}` as const,selectionId:i.id,catalogGroup:isGroup};
                return <DockItemMenu key={i.id} target={target} onOpen={()=>pick(i)}><Button variant="outline" type="button" onClick={() => pick(i)}
                  className="flex h-auto w-full whitespace-normal items-start gap-3 rounded-lg border border-border bg-card p-4 text-left shadow-soft transition-colors hover:bg-accent">
                  <span className="text-2xl leading-none">{i.icon ?? '🧰'}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{i.title}</span>
                    {(i.subtitle || i.description) && <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">{i.subtitle ?? i.description}</span>}
                    {i.status === 'developing' && <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground"><Clock className="size-3" />{zh ? '开发中' : 'In development'}</span>}
                    {children.get(i.id)?.length ? <span className="mt-1 block text-[11px] text-muted-foreground">{children.get(i.id)?.length ?? 0} {zh ? '个子工具' : 'sub-tools'}</span> : null}
                  </span>
                </Button></DockItemMenu>;
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ToolView({ item, zh, onBack }: { item: PublicItem; zh: boolean; onBack: () => void }) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b border-border p-3">
        <Button variant="ghost" size="sm" onClick={onBack}><ArrowLeft className="size-4" />{zh ? '返回工具列表' : 'Back to tools'}</Button>
        <span className="truncate text-sm font-medium">{item.icon} {item.title}</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <MyToolsRuntime item={item} zh={zh} />

      </div>
    </div>
  );
}

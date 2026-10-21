import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { ArrowLeft, ExternalLink, Search, Clock } from 'lucide-react';
import { getMyToolsCatalog } from '@/lib/my-tools/catalog.functions';
import type { PublicItem } from '@/lib/my-tools/catalog-policy';
import { resolveTool } from './runtime/resolve';
import { ToolRuntime } from './runtime/ToolRuntime';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/i18n';
import { cn } from '@/lib/utils';

export const myToolsCatalogKey = ['my-tools', 'public-catalog'] as const;

export function MyToolsBrowser() {
  const { language } = useLanguage();
  const zh = language === 'zh-CN';
  const fetchCatalog = useServerFn(getMyToolsCatalog);
  const q = useQuery({ queryKey: myToolsCatalogKey, queryFn: () => fetchCatalog(), staleTime: 60_000 });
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

  if (q.isLoading) return <div className="py-24 text-center text-sm text-muted-foreground">{zh ? '正在加载工具…' : 'Loading tools…'}</div>;
  if (q.error) return <div className="py-24 text-center text-sm text-destructive">{(q.error as Error).message}</div>;
  if (!data || data.categories.length === 0)
    return <div className="py-24 text-center text-sm text-muted-foreground">{zh ? '还没有可用的工具数据。' : 'No tool data is available yet.'}</div>;

  if (open) return <ToolView item={open} zh={zh} onBack={() => setOpen(null)} />;

  const pick = (i: PublicItem) => (children.get(i.id)?.length ? (setGroup(i), setTerm('')) : setOpen(i));

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="relative border-b border-border p-3">
        <Search className="pointer-events-none absolute left-6 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={term} onChange={e => setTerm(e.target.value)} placeholder={zh ? '搜索工具' : 'Search tools'} className="h-10 rounded-full pl-10" aria-label={zh ? '搜索工具' : 'Search tools'} />
      </div>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-border p-2 md:w-56 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r">
          {data.categories.map(c => (
            <button key={c.id} type="button" onClick={() => { setCat(c.id); setGroup(null); setTerm(''); }}
              className={cn('flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent', activeCat === c.id && !term && 'bg-accent font-medium')}>
              <span>{c.icon}</span><span className="truncate">{c.title}</span>
            </button>
          ))}
        </nav>
        <section className="min-h-0 flex-1 overflow-y-auto p-4">
          {group && !term && (
            <Button variant="ghost" size="sm" className="mb-3" onClick={() => setGroup(null)}><ArrowLeft className="size-4" />{group.title}</Button>
          )}
          {list.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">{zh ? '没有找到工具' : 'No tools found'}</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {list.map(i => (
                <button key={i.id} type="button" onClick={() => pick(i)}
                  className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-left shadow-soft transition-colors hover:bg-accent">
                  <span className="text-2xl leading-none">{i.icon ?? '🧰'}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{i.title}</span>
                    {(i.subtitle || i.description) && <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">{i.subtitle ?? i.description}</span>}
                    {i.status === 'developing' && <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground"><Clock className="size-3" />{zh ? '开发中' : 'In development'}</span>}
                    {children.get(i.id)?.length ? <span className="mt-1 block text-[11px] text-muted-foreground">{children.get(i.id)!.length} {zh ? '个子工具' : 'sub-tools'}</span> : null}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ToolView({ item, zh, onBack }: { item: PublicItem; zh: boolean; onBack: () => void }) {
  const r = resolveTool(item.link_url, item.external_url);
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b border-border p-3">
        <Button variant="ghost" size="sm" onClick={onBack}><ArrowLeft className="size-4" />{zh ? '返回工具列表' : 'Back to tools'}</Button>
        <span className="truncate text-sm font-medium">{item.icon} {item.title}</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {r.type === 'runtime' && <ToolRuntime kind={r.kind} toolKey={r.key} />}
        {r.type === 'external' && (
          <div className="py-16 text-center"><Button asChild><a href={r.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-4" />{zh ? '打开外部网站' : 'Open website'}</a></Button></div>
        )}
        {r.type === 'pending' && (
          <div className="mx-auto max-w-md py-16 text-center text-sm text-muted-foreground">
            <p className="font-medium text-foreground">{zh ? '此工具尚未完成迁移' : 'This tool has not been migrated yet'}</p>
            <p className="mt-2">
              {r.reason === 'database' && (zh ? `模块「${r.module}」需要的数据已导入，但使用界面还未接入。` : `Data for module "${r.module}" is imported, but its interface is not connected yet.`)}
              {r.reason === 'service' && (zh ? `模块「${r.module}」需要外部服务配置，尚未启用。` : `Module "${r.module}" needs an external service that is not enabled yet.`)}
              {r.reason === 'module' && (zh ? `模块「${r.module}」需要额外依赖，尚未安装。` : `Module "${r.module}" needs extra dependencies that are not installed yet.`)}
            </p>
          </div>
        )}
        {r.type === 'none' && <p className="py-16 text-center text-sm text-muted-foreground">{zh ? '此工具还没有配置使用方式。' : 'This tool has no usage configured yet.'}</p>}
      </div>
    </div>
  );
}

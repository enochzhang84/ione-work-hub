import { useMemo, useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Check, Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { SiteIcon } from '@/components/webdirectory/site-icon';
import { ToolIcon } from '@/components/toolbox/icon';
import { useDock, sourceFor } from '@/hooks/use-dock';
import { useSession } from '@/hooks/use-auth';
import { useLanguage } from '@/i18n';
import { getMyToolsCatalog } from '@/lib/my-tools/catalog.functions';
import { validateShortcutUrl, type DockTarget } from '@/lib/desktop/dock-policy';

export type EditingLink = { appId: string; name: string; url: string };

export function AddShortcutDialog({ open, onOpenChange, editing }: { open: boolean; onOpenChange: (v: boolean) => void; editing?: EditingLink | null }) {
  const dock = useDock(); const { language } = useLanguage(); const zh = language === 'zh-CN';
  const { data: session } = useSession();
  const [name, setName] = useState(''); const [url, setUrl] = useState(''); const [touched, setTouched] = useState(false);
  const [q, setQ] = useState(''); const [cat, setCat] = useState<string>('all');
  useEffect(() => { if (open) { setName(editing?.name ?? ''); setUrl(editing?.url ?? ''); setTouched(false); setQ(''); setCat('all'); } }, [open, editing]);
  const fetchCatalog = useServerFn(getMyToolsCatalog);
  const catalog = useQuery({ queryKey: ['my-tools', 'public-catalog', session?.user.id], queryFn: () => fetchCatalog(), staleTime: 60_000, enabled: open && !!session?.user.id });
  const safe = validateShortcutUrl(url);
  const apps = useMemo(() => (dock?.targets ?? []).filter(t => (t.source === 'site' || t.source === 'quick') && t.launchMode !== 'unavailable'), [dock?.targets]);
  if (!dock) return null;
  const busy = dock.pending || !dock.ready;
  const term = q.trim().toLowerCase();
  const items = (catalog.data?.items ?? []).filter(i => !i.parent_id && (cat === 'all' || i.category_id === cat) && (!term || i.title.toLowerCase().includes(term)));
  const seenRoutes = new Set<string>();
  const appList = apps.filter(a => { const k = a.route ?? a.appId; if (seenRoutes.has(k)) return false; seenRoutes.add(k); return !term || a.name.toLowerCase().includes(term); });
  const linkPinned = (route: string | null) => !!route && dock.targets.some(t => t.source === 'link' && t.route === route && dock.isPinned(t));
  const submitLink = () => {
    setTouched(true); if (!safe || !name.trim()) return;
    if (editing) { dock.editLink(editing.appId, name, safe); toast.success(zh ? '快捷方式已更新' : 'Shortcut updated'); onOpenChange(false); return; }
    if (dock.addLink(name, safe)) { toast.success(zh ? '已添加到 Dock' : 'Added to Dock'); onOpenChange(false); }
    else toast.info(zh ? '该网址已在 Dock 中' : 'This URL is already in the Dock');
  };
  const addRow = (t: { source: string; id: string; route: string | null }, label: string) => {
    const src = sourceFor(t.source, t.id, t.route);
    if (dock.isPinned(src) || (t.source !== 'mytool' && linkPinned(t.route))) { toast.info(zh ? '已在 Dock 中' : 'Already in Dock'); return; }
    dock.pin(src); toast.success(zh ? `已添加「${label}」` : `Added “${label}”`);
  };
  const Row = ({ icon, label, sub, added, onAdd }: { icon: React.ReactNode; label: string; sub?: string | null; added: boolean; onAdd: () => void }) => (
    <li className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-muted/60">
      <span className="flex size-8 shrink-0 items-center justify-center">{icon}</span>
      <span className="min-w-0 flex-1"><span className="block truncate text-sm">{label}</span>{sub && <span className="block truncate text-xs text-muted-foreground">{sub}</span>}</span>
      <Button size="sm" variant={added ? 'ghost' : 'secondary'} disabled={added || busy} onClick={onAdd} aria-label={`${zh ? '添加' : 'Add'} ${label}`}>{added ? <><Check className="size-3.5" />{zh ? '已添加' : 'Added'}</> : <><Plus className="size-3.5" />{zh ? '添加' : 'Add'}</>}</Button>
    </li>
  );
  const linkForm = (
    <div className="space-y-4">
      <div className="flex items-center gap-3"><SiteIcon name={name || '?'} url={safe ?? ''} iconUrl={null} className="size-10 rounded-xl" /><p className="text-xs text-muted-foreground">{zh ? '图标自动从网站获取，失败时使用默认图标。' : 'Icon is fetched from the site; a default is used if unavailable.'}</p></div>
      <div className="space-y-1.5"><Label htmlFor="sc-name">{zh ? '快捷方式名称' : 'Shortcut name'} *</Label><Input id="sc-name" value={name} maxLength={60} onChange={e => setName(e.target.value)} />{touched && !name.trim() && <p className="text-xs text-destructive">{zh ? '请输入名称' : 'Name is required'}</p>}</div>
      <div className="space-y-1.5"><Label htmlFor="sc-url">{zh ? '网站 URL' : 'Website URL'} *</Label><Input id="sc-url" value={url} placeholder="https://example.com" inputMode="url" onChange={e => setUrl(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') submitLink(); }} />{touched && !safe && <p className="text-xs text-destructive">{zh ? '仅支持有效的 http/https 地址' : 'Only valid http/https URLs are allowed'}</p>}</div>
      <div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => onOpenChange(false)}>{zh ? '取消' : 'Cancel'}</Button><Button disabled={busy} onClick={submitLink}>{editing ? (zh ? '保存' : 'Save') : (zh ? '添加到 Dock' : 'Add to Dock')}</Button></div>
    </div>
  );
  const search = <div className="relative"><Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input className="pl-8" value={q} onChange={e => setQ(e.target.value)} placeholder={zh ? '搜索…' : 'Search…'} /></div>;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="dock-shortcut-dialog z-[420] max-w-lg">
        <DialogHeader><DialogTitle>{editing ? (zh ? '编辑快捷方式' : 'Edit shortcut') : (zh ? '添加快捷方式' : 'Add shortcut')}</DialogTitle><DialogDescription>{zh ? '快捷方式只保存引用，不会复制或修改原有数据。' : 'Shortcuts store references only; original data is unchanged.'}</DialogDescription></DialogHeader>
        {editing ? linkForm : (
          <Tabs defaultValue="link" onValueChange={() => setQ('')}>
            <TabsList className="grid w-full grid-cols-3"><TabsTrigger value="link">{zh ? '网站链接' : 'Website'}</TabsTrigger><TabsTrigger value="tools">{zh ? '我的工具' : 'My Tools'}</TabsTrigger><TabsTrigger value="apps">{zh ? '已有应用' : 'Existing apps'}</TabsTrigger></TabsList>
            <TabsContent value="link" className="pt-3">{linkForm}</TabsContent>
            <TabsContent value="tools" className="space-y-3 pt-3">
              {search}
              <div className="flex flex-wrap gap-1.5">{[{ id: 'all', title: zh ? '全部' : 'All' }, ...(catalog.data?.categories ?? [])].map(c => <Button key={c.id} size="sm" variant={cat === c.id ? 'default' : 'outline'} className="h-7 rounded-full text-xs" onClick={() => setCat(c.id)}>{c.title}</Button>)}</div>
              <ul className="max-h-72 space-y-0.5 overflow-y-auto">{catalog.isLoading ? <li className="p-4 text-center text-sm text-muted-foreground">{zh ? '加载中…' : 'Loading…'}</li> : catalog.isError ? <li className="p-4 text-center text-sm text-destructive">{zh ? '无法读取我的工具目录' : 'Could not load My Tools'}</li> : items.length === 0 ? <li className="p-4 text-center text-sm text-muted-foreground">{zh ? '没有匹配的工具' : 'No matching tools'}</li> : items.map(i => <Row key={i.id} icon={<span className="text-xl">{i.icon ?? '🧰'}</span>} label={i.title} sub={i.subtitle} added={dock.isPinned(sourceFor('mytool', i.id, null))} onAdd={() => addRow({ source: 'mytool', id: i.id, route: null }, i.title)} />)}</ul>
            </TabsContent>
            <TabsContent value="apps" className="space-y-3 pt-3">
              {search}
              <ul className="max-h-72 space-y-0.5 overflow-y-auto">{appList.length === 0 ? <li className="p-4 text-center text-sm text-muted-foreground">{zh ? '没有匹配的应用' : 'No matching apps'}</li> : appList.map((a: DockTarget) => <Row key={a.appId} icon={a.launchMode === 'external' ? <SiteIcon name={a.name} url={a.route ?? ''} iconUrl={a.icon} className="size-7 rounded-lg" /> : <ToolIcon name={a.icon} className="size-5" />} label={a.name} sub={a.source === 'quick' ? (zh ? '快捷方式' : 'Shortcut') : (zh ? '网站大全' : 'Web Directory')} added={dock.isPinned(a) || linkPinned(a.route)} onAdd={() => addRow(a, a.name)} />)}</ul>
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
}

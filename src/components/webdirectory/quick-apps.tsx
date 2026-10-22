import { Link } from "@tanstack/react-router";
import { Grip, Plus, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { SiteIcon } from "./site-icon";
import { ToolIcon } from "@/components/toolbox/icon";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useIsAdmin } from "@/hooks/use-auth";
import { useTools } from "@/hooks/use-workspace";
import { useTrackResourceVisit } from "@/hooks/use-resources";
import { DEFAULT_QUICK_APPS, useAddQuickApp, useQuickApps, useRemoveQuickApp, useReorderQuickApps, useSeedQuickApps, type DirectorySite, type QuickAppRow } from "@/hooks/use-web-directory";
import { useLanguage, useT } from "@/i18n";
import { dedupeSystemShortcuts, shortcutGroup } from "@/lib/workspace-policy";
import { MyToolsDialog } from "@/components/my-tools/MyToolsDialog";
import { DockItemMenu } from '@/components/desktop/DockItemMenu';
import { sourceFor, useDock } from '@/hooks/use-dock';
import { useAppLauncher } from '@/hooks/use-app-launcher';
import { isPlainLaunch } from '@/lib/desktop/app-launch-policy';

type PickerTab = "system_page" | "tool" | "website";
const REQUIRED = ["resources", "my-tools", "private-drive", "templates", "ai", "favorites", "recent", "data", "settings", "gmail"];

export function QuickApps({ sites, trigger, onDesktopOpen, inline = false, onLaunch }: { sites: DirectorySite[]; trigger?: ReactNode; onDesktopOpen?: (url: string) => boolean; inline?: boolean; onLaunch?: () => void }) {
  const t = useT();
  const { language } = useLanguage();
  const dock = useDock();
  const launcher = useAppLauncher();
  const zh = language === "zh-CN";
  const { data: apps = [], isLoading, isError, refetch } = useQuickApps();
  const { data: isAdmin = false } = useIsAdmin();
  const { data: tools = [] } = useTools();
  const seed = useSeedQuickApps();
  const add = useAddQuickApp();
  const remove = useRemoveQuickApp();
  const reorder = useReorderQuickApps();
  const track = useTrackResourceVisit();
  const [editing, setEditing] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [myToolsOpen, setMyToolsOpen] = useState(false);
  const [picker, setPicker] = useState<PickerTab | null>(null);
  const dragId = useRef<string | null>(null);
  const onError = (error: Error) => toast.error(error.message);
  const label = (app: QuickAppRow) => zh ? app.name_zh || app.name : app.name;
  const base = apps.length ? apps : DEFAULT_QUICK_APPS.filter(a => a.item_id !== "gmail" || !sites.some(s => s.url === a.url)).map((app, index) => ({ ...app, id: `builtin:${app.item_id}`, item_type: "system_page" as const, sort_order: index }));
  const supplement = DEFAULT_QUICK_APPS.filter(a => REQUIRED.includes(a.item_id) && !base.some(b =>
    b.url === a.url || (a.item_id === "my-tools" && ["/my-tools", "/admin/my-tools"].includes(b.url ?? "")),
  )).map((app, index) => ({ ...app, id: `builtin:${app.item_id}`, item_type: "system_page" as const, sort_order: 900 + index }));
  const admin: QuickAppRow[] = isAdmin && !base.some(a => a.url === "/admin") ? [{ id: "builtin:admin", item_type: "system_page", item_id: "admin", name: "Admin", name_zh: "后台管理", icon: "ShieldCheck", url: "/admin", sort_order: 999 }] : [];
  const items = dedupeSystemShortcuts([...base, ...supplement, ...admin], isAdmin);
  const onDrop = (target: QuickAppRow) => {
    const from = dragId.current;
    dragId.current = null;
    if (!from || from === target.id || target.id.startsWith("builtin:")) return;
    const next = [...apps];
    const fromIndex = next.findIndex(a => a.id === from);
    const toIndex = next.findIndex(a => a.id === target.id);
    if (fromIndex < 0 || toIndex < 0) return;
    const [moved] = next.splice(fromIndex, 1);
    if (!moved) return;
    next.splice(toIndex, 0, moved);
    // No speculative order: failed writes leave the current menu intact.
    reorder.mutate(next, { onSuccess: () => toast.success(t("wd.orderSaved")), onError });
  };
  const addItem = (values: Parameters<typeof add.mutate>[0]) => add.mutate(values, { onSuccess: () => { toast.success(t("wd.saved")); setPicker(null); }, onError });
  const isMyTools = (app: QuickAppRow) => app.item_type === "system_page" && ["/my-tools", "/admin/my-tools"].includes(app.url ?? "");
  const panel = <>
        <header className="flex items-center justify-between"><p className="text-sm font-semibold">{t("wd.quickApps")}</p><div className="flex gap-1">
          {editing ? <Button variant="ghost" size="sm" disabled={seed.isPending} onClick={() => seed.mutate(undefined, { onSuccess: () => toast.success(t("wd.saved")), onError })}>{t("wd.reset")}</Button> : null}
          <Button variant="ghost" size="sm" className="text-primary" onClick={() => { setEditing(v => !v); setPicker(null); }}>{t(editing ? "wd.done" : "wd.edit")}</Button>
        </div></header>
        {isError ? <Button variant="ghost" onClick={() => { void refetch(); }}>{t("work.retry")}</Button> : null}
        <div className="mt-2 max-h-[min(75dvh,800px)] overflow-y-auto overscroll-contain">
          {(["tools", "personal", "system"] as const).map(group => <section key={group} className="border-b border-border py-3 last:border-b-0">
            <h3 className="mb-2 text-[11px] font-semibold text-muted-foreground">{t(group === "tools" ? "work.toolsGroup" : group === "personal" ? "work.personalGroup" : "work.systemGroup")}</h3>
            <div className="grid grid-cols-3 gap-1">{items.filter(a => shortcutGroup(a) === group || (group === "tools" && isMyTools(a))).filter(a => group !== "system" || !isMyTools(a)).map(app => {
              const isStored = !app.id.startsWith("builtin:");
              const inner = <span className="flex min-h-[90px] w-full flex-col items-center justify-start gap-1.5 rounded-xl px-1 py-2.5">
                {app.item_type === "website" ? <SiteIcon name={label(app)} url={app.url ?? ""} iconUrl={app.icon} className="size-9 rounded-xl" /> : <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-foreground"><ToolIcon name={app.icon} className="size-4" /></span>}
                <span className="line-clamp-2 w-full break-words text-center text-[11px] font-normal leading-4">{isMyTools(app) ? t("admin.myTools") : app.url === "/app/private-drive" ? t("work.privateDrive") : label(app)}</span>
              </span>;
              const handleOpen = () => {
                setPopoverOpen(false);
                onLaunch?.();
                const site = sites.find(s => s.source === "public" && (s.id === app.item_id || s.url === app.url));
                if (site && app.item_type !== "system_page") track.mutate(site.id, { onError });
              };
              const source = sourceFor('quick', app.id, app.url);
              const adminEntry = app.item_type==='system_page' && app.item_id==='admin';
              const target = { ...(dock?.targets.find(v => v.appId === source.appId) ?? { name: label(app), icon: app.icon, route: app.url, launchMode: /^https?:/i.test(app.url ?? '') ? 'external' as const : 'route' as const }), ...source, explicitAdmin:adminEntry };
              const launchDesktop = () => { if(!launcher)return false;setPopoverOpen(false);onLaunch?.();if(isMyTools(app))return launcher.launchRoute('/my-tools');launcher.launch(target);return true; };
              const menuOpen = () => { if(launchDesktop())return;setPopoverOpen(false);onLaunch?.();if(isMyTools(app)){if(!onDesktopOpen?.('/my-tools'))setMyToolsOpen(true);}else dock?.open(target); };
              const entry = <div className="relative min-w-0" draggable={editing && isStored} onDragStart={() => { dragId.current = app.id; }} onDragOver={e => editing && e.preventDefault()} onDrop={() => onDrop(app)}>
                {editing && isStored ? <Button variant="outline" size="icon" className="absolute right-0 top-0 z-10 size-5 rounded-full" aria-label={`${label(app)} · ${t("wd.remove")}`} disabled={remove.isPending} onClick={() => remove.mutate(app.id, { onError })}><X className="size-3" /></Button> : null}
                {editing ? <div className="opacity-70">{inner}</div> : isMyTools(app) ? <Button variant="ghost" className="h-auto w-full p-0" onClick={menuOpen}>{inner}</Button> : /^https?:/i.test(app.url ?? "") ? <Button asChild variant="ghost" className="h-auto w-full p-0"><a data-app-launch href={app.url ?? ""} target="_blank" rel="noopener noreferrer" onClick={e=>{if(isPlainLaunch(e)&&launchDesktop()){e.preventDefault();return;}handleOpen();}}>{inner}</a></Button> : <Button asChild variant="ghost" className="h-auto w-full p-0"><Link data-app-launch to={app.url ?? "/app"} onClick={e => { if(isPlainLaunch(e)&&launchDesktop()){e.preventDefault();return;}handleOpen();if(onDesktopOpen?.(app.url??'/app'))e.preventDefault(); }}>{inner}</Link></Button>}
              </div>;
              return editing ? <div key={app.id}>{entry}</div> : <DockItemMenu key={app.id} target={target} onOpen={menuOpen}>{entry}</DockItemMenu>;
            })}</div>
          </section>)}
        </div>
        <div className="mt-2 border-t border-border pt-2">
          {picker ? <>
            <div className="flex flex-wrap items-center gap-1">{(["system_page", "tool", "website"] as const).map(tab => <Button key={tab} size="sm" variant={picker === tab ? "secondary" : "ghost"} onClick={() => setPicker(tab)}>{t(tab === "system_page" ? "wd.system" : tab === "tool" ? "wd.tool" : "wd.website")}</Button>)}<Button variant="ghost" size="sm" onClick={() => setPicker(null)}>{t("wd.cancel")}</Button></div>
            <div className="mt-2 max-h-48 overflow-y-auto">{picker === "system_page" ? DEFAULT_QUICK_APPS.map(page => <PickerRow key={page.item_id} icon={<ToolIcon name={page.icon} className="size-4" />} label={zh ? page.name_zh : page.name} onSelect={() => addItem({ ...page, item_type: "system_page" })} />) : picker === "tool" ? tools.map(tool => <PickerRow key={tool.id} icon={<ToolIcon name={tool.icon} className="size-4" />} label={tool.name} onSelect={() => addItem({ item_type: "tool", item_id: tool.slug, name: tool.name, name_zh: tool.name, icon: tool.icon, url: tool.route ?? `/app/tools/${tool.slug}` })} />) : sites.map(site => <PickerRow key={site.key} icon={<SiteIcon name={site.name} url={site.url} iconUrl={site.icon_url} className="size-5 rounded-md" />} label={site.name} onSelect={() => addItem({ item_type: "website", item_id: site.id, name: site.name, name_zh: site.name, icon: site.icon_url, url: site.url })} />)}</div>
          </> : <Button variant="ghost" className="w-full text-xs text-muted-foreground" disabled={isLoading} onClick={() => setPicker("system_page")}><Plus />{t("wd.addQuickApp")}</Button>}
        </div>
  </>;
  return <><MyToolsDialog open={myToolsOpen} onOpenChange={setMyToolsOpen}/>{inline ? <div data-quick-apps-panel>{panel}</div> : <Popover open={popoverOpen} onOpenChange={setPopoverOpen}><PopoverTrigger asChild>{trigger ?? <Button variant="outline" size="icon" aria-label={t('wd.quickApps')} className="rounded-full bg-card text-muted-foreground shadow-soft"><Grip/></Button>}</PopoverTrigger><PopoverContent align="end" className="z-[300] w-[352px] max-w-[calc(100vw-2rem)] rounded-2xl p-4 [letter-spacing:0]" data-quick-apps-panel>{panel}</PopoverContent></Popover>}</>;
}
function PickerRow({ icon, label, onSelect }: { icon: React.ReactNode; label: string; onSelect: () => void }) {
  return <Button variant="ghost" className="h-auto w-full justify-start px-2 py-1.5 text-xs" onClick={onSelect}>{icon}<span className="truncate">{label}</span></Button>;
}

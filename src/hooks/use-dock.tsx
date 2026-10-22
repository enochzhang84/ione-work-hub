import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { useDesktopPreferences } from './use-desktop-preferences';
import { DEFAULT_QUICK_APPS, useDirectorySites, useQuickApps } from './use-web-directory';
import { useTools, useTrackUsage } from './use-workspace';
import { useRecordSoftwareLaunch } from './use-software-workspace';
import { useResources, useTrackResourceVisit } from './use-resources';
import { useIsAdmin, useSession } from './use-auth';
import { useLanguage } from '@/i18n';
import { getMyToolsCatalog } from '@/lib/my-tools/catalog.functions';
import { APP_ICONS, APP_TITLES, DEFAULT_DOCK_APPS, SYSTEM_ROUTES, dockPins, reorderDockPins, safeLaunchRoute, addLinkPin, editLinkPin, isLinkPin, setDockPin, systemSource, targetIdentity, windowAppForRoute, type DockSource, type DockTarget } from '@/lib/desktop/dock-policy';
import type { SystemDesktopApp } from '@/lib/desktop/window-policy';
import { APP_ROUTES, resolveAppLaunch } from '@/lib/desktop/app-launch-policy';
import { resolveTool } from '@/components/my-tools/runtime/resolve';
import { launchHistory } from '@/lib/desktop/launch-history-policy';

type Launcher = (target: DockTarget) => boolean;
type DockContextValue = { targets: DockTarget[]; pins: ReturnType<typeof dockPins>; pending: boolean; ready: boolean; isPinned: (source: DockSource) => boolean; toggle: (source: DockSource) => void; reorder: (from: string, to: string) => void; open: (target: DockTarget) => void; attach: (launch: Launcher) => () => void; info: (target: DockTarget) => void; pin: (source: DockSource) => void; addLink: (name: string, url: string) => boolean; editLink: (appId: string, name: string, url: string) => void };
const DockContext = createContext<DockContextValue | null>(null);
export function useDock() { return useContext(DockContext); }
export function sourceFor(source: string, id: string, route: string | null): DockSource { return { source, id, appId: source === 'mytool' ? `mytool:${id}` : targetIdentity(route, `${source}:${id}`) }; }
export function DockProvider({ children }: { children: ReactNode }) {
  const prefs = useDesktopPreferences(); const { sites } = useDirectorySites(); const { data: quick = [] } = useQuickApps(); const { data: tools = [] } = useTools();
  const {data:resources=[]}=useResources();
  const allSites=[...sites,...resources.filter(r=>!sites.some(s=>s.key===`public:${r.id}`)).map(r=>({key:`public:${r.id}`,id:r.id,source:'public' as const,name:r.name,url:r.url,icon_url:r.icon_url}))];
  const { data: isAdmin = false } = useIsAdmin(); const { data: session } = useSession(); const { language } = useLanguage(); const zh = language === 'zh-CN'; const navigate = useNavigate();
  const fields = prefs.data?.fields as Record<string, unknown> | undefined;
  const persisted = dockPins(fields?.['dock'] && typeof fields['dock'] === 'object' ? (fields['dock'] as Record<string, unknown>)['pins'] : undefined);
  const [optimistic, setOptimistic] = useState<{owner:string;pins:ReturnType<typeof dockPins>} | null>(null);
  const pins = optimistic && optimistic.owner===session?.user.id ? optimistic.pins : persisted;
  const trackTool=useTrackUsage();const trackResource=useTrackResourceVisit();const trackSoftware=useRecordSoftwareLaunch();
  const fetchCatalog = useServerFn(getMyToolsCatalog);
  const catalog = useQuery({ queryKey: ['my-tools', 'public-catalog', session?.user.id], queryFn: () => fetchCatalog(), staleTime: 60_000, enabled: !!session?.user.id&&pins.some(p => p.pinned && p.source === 'mytool') });
  const targets = useMemo(() => {
    const system: DockTarget[] = (Object.keys(SYSTEM_ROUTES) as SystemDesktopApp[]).map(id => ({ ...systemSource(id), name: APP_TITLES[id]?.[zh ? 1 : 0] ?? id, icon: APP_ICONS[id] ?? null, route: SYSTEM_ROUTES[id], launchMode: 'window', windowApp: id }));
    const make = (source: string, id: string, name: string, icon: string | null, route: string | null): DockTarget => {
      const safe = safeLaunchRoute(route); const r = safe ? resolveAppLaunch(safe, typeof window==='undefined'?'https://lionetools.app':window.location.origin, true) : null; const app = r?.mode === 'window' ? r.app : undefined;
      const adminRoute = /^\/admin(?:\/|$)/.test(safe ?? '');
      const explicitAdmin = adminRoute && (source === 'quick' || source === 'link');
      const forbidden = adminRoute && (!isAdmin || !explicitAdmin);
      return { ...sourceFor(source, id, safe), name, icon, route: safe, launchMode: !safe || forbidden ? 'unavailable' : app ? 'window' : /^https?:/.test(safe) ? 'external' : 'route', windowApp: forbidden ? undefined : app, explicitAdmin };
    };
    const links: DockTarget[] = pins.filter(isLinkPin).map(l => ({ ...make('link',l.id,l.name,null,l.url), appId:l.appId }));
    const imported: DockTarget[] = (catalog.data?.items ?? []).map(i => {
      const group = (catalog.data?.items ?? []).some(child => child.parent_id === i.id);
      const r = resolveTool(i.link_url,i.external_url);
      const base = { ...sourceFor('mytool', i.id, null), name:i.title, icon:i.icon, selectionId:i.id, catalogGroup:group };
      if (!group && (r.type==='route'||r.type==='external')) return {...make('mytool',i.id,i.title,i.icon,r.url),selectionId:i.id};
      return {...base,route:'/my-tools',launchMode:'mytool',windowApp:group?'my-tools':`mytool:${i.id}`};
    });
    const appTargets=Object.entries(APP_ROUTES).filter(([,id])=>id!=='desktop'&&!(id in SYSTEM_ROUTES)).map(([route,id])=>make('app',id,APP_TITLES[id]?.[zh?1:0]??id,APP_ICONS[id]??null,route));
    return [...links, ...DEFAULT_QUICK_APPS.map(a=>make('quick',`builtin:${a.item_id}`,zh?a.name_zh:a.name,a.icon,a.url)), ...quick.map(a => make('quick', a.id, zh ? a.name_zh || a.name : a.name, a.icon, a.url)), ...allSites.map(s => make('site', s.key, s.name, s.icon_url, s.url)), ...appTargets, ...tools.map(t => make('tool', t.slug, t.name, t.icon, t.route ?? `/app/tools/${t.slug}`)), ...imported, ...system];
  }, [quick, sites, resources, tools, catalog.data, isAdmin, zh, pins]);
  const launcher = useRef<Launcher | null>(null);
  const pendingRef = useRef(false);
  const savePins = (next: ReturnType<typeof dockPins>) => {
    if (pendingRef.current || prefs.isLoading || prefs.isError || !session?.user.id) return;
    pendingRef.current = true; setOptimistic({owner:session.user.id,pins:next});
    prefs.saveDock.mutate(next, { onError: (e: Error) => { setOptimistic(null); void prefs.refetch(); toast.error(e.message); }, onSuccess: () => setOptimistic(null), onSettled: () => { pendingRef.current = false; } });
  };
  const isPinned = (source: DockSource) => DEFAULT_DOCK_APPS.some(id => source.appId === `system:${id}` || id==='ai'&&source.appId==='route:/app/ai') || pins.some(p => p.appId === source.appId && p.pinned);
  const open = (target: DockTarget) => {
    if (target.launchMode === 'unavailable') { toast.error(zh ? '当前入口不可用，原程序数据已保留' : 'Entry unavailable; original data is preserved'); return; }
    if(target.source==='running'&&launcher.current?.(target))return;
    const resolution = target.route ? resolveAppLaunch(target.route, window.location.origin, target.explicitAdmin === true) : null;
    const dispatched = target.launchMode !== 'mytool' && resolution?.mode === 'window' && resolution.app !== 'desktop' ? { ...target, windowApp: resolution.app } : target;
    if (launcher.current && target.launchMode !== 'mytool' && resolution?.mode === 'unavailable') { toast.error(zh ? '此入口没有已接入的独立 APP 界面' : 'No standalone app view is connected for this entry'); return; }
    const onError=(error:Error)=>toast.error(error.message);
    const history=target.launchMode==='mytool'?null:launchHistory(target,allSites,tools,quick);
    if(history?.kind==='resource')trackResource.mutate(history.id,{onError});
    else if(history?.kind==='software')trackSoftware.mutate(history.id,{onError});
    else if(history?.kind==='tool')trackTool.mutate(history.id,{onError});
    if (launcher.current?.(dispatched)) return;
    if (target.launchMode === 'external' && target.route) window.open(target.route, '_blank', 'noopener,noreferrer');
    else if (target.launchMode === 'mytool') void navigate({ to: '/my-tools', search: target.selectionId ? { dockItem: target.selectionId } : {} });
    else if (target.source === 'system' && target.id === 'common') void navigate({ to: '/app', search: { dockWindow: 'common' } });
    else if (target.route) void navigate({ to: target.route });
  };
  return <DockContext.Provider value={{ targets, pins, pending: prefs.saveDock.isPending, ready: !prefs.isLoading && !prefs.isError && !!session?.user.id, isPinned, toggle: source => savePins(setDockPin(pins, source, !isPinned(source), new Date().toISOString())), reorder: (from, to) => savePins(reorderDockPins(pins, from, to, new Date().toISOString())), open, attach: launch => { launcher.current = launch; return () => { if (launcher.current === launch) launcher.current = null; }; }, pin: source => { if (!isPinned(source)) savePins(setDockPin(pins, source, true, new Date().toISOString())); }, addLink: (name, url) => { const next = addLinkPin(pins, crypto.randomUUID(), name, url, new Date().toISOString()); if (next === pins) return false; savePins(next); return true; }, editLink: (appId, name, url) => savePins(editLinkPin(pins, appId, name, url, new Date().toISOString())), info: target => toast.info(target.name, { description: `${target.launchMode} · ${target.route ?? target.appId}` }) }}>{children}</DockContext.Provider>;
}
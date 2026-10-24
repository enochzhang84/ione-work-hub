import { lazy, Suspense, useEffect, useState, type CSSProperties } from 'react';
import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { HardDrive, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuSeparator } from '@/components/ui/context-menu';
import { useDesktopPreferences } from '@/hooks/use-desktop-preferences';
import { useDesktopWindows } from '@/hooks/use-desktop-windows';
import { useDirectorySites } from '@/hooks/use-web-directory';
import { useLanguage, useT } from '@/i18n';
import { supabase } from '@/integrations/supabase/client';
import { DesktopTopBar } from './DesktopTopBar';
import { DesktopWindow } from './DesktopWindow';
import { DesktopDock, APP_TITLES } from './DesktopDock';
import { WALLPAPERS } from './wallpapers';
import { useDock } from '@/hooks/use-dock';
import { useUserWallpapers } from '@/hooks/use-wallpapers';
import { rotationPick } from '@/lib/desktop/preferences';
import { AppLauncherProvider } from '@/hooks/use-app-launcher';
import { resolveAppLaunch, isPlainLaunch } from '@/lib/desktop/app-launch-policy';
import { sourceFor } from '@/hooks/use-dock';
import { DesktopAppView } from './DesktopAppView';
import type { DockSource } from '@/lib/desktop/dock-policy';
import { AiPage } from '@/components/apps/AiAssistant';
import { AILaunchBridge } from './AILaunchBridge';
import { isVerifiedWindowTarget, type AppLaunchResult } from '@/lib/ai/app-registry';
import type { DockTarget } from '@/lib/desktop/dock-policy';

const Directory=lazy(()=>import('@/components/webdirectory/WebDirectory').then(m=>({default:m.WebDirectory})));
const Software=lazy(()=>import('@/components/webdirectory/software-workspace').then(m=>({default:m.SoftwareWorkspace})));
const Settings=lazy(()=>import('./DesktopSettings').then(m=>({default:m.DesktopSettings})));
const Account=lazy(()=>import('./AccountPage').then(m=>({default:m.AccountPage})));
const MyTools=lazy(()=>import('@/components/my-tools/MyToolsBrowser').then(m=>({default:m.MyToolsBrowser})));
export function DesktopShell(){
  const m=useDesktopWindows();const q=useDesktopPreferences();const p=q.preferences;const {sites}=useDirectorySites();const {language}=useLanguage();const zh=language==='zh-CN';const t=useT();const navigate=useNavigate();
  const dock=useDock();const [selection,setSelection]=useState<{id:string;serial:number}|null>(null);
  const [aiPanel,setAIPanel]=useState(false);
  const searchStr=useRouterState({select:s=>s.location.searchStr});
  useEffect(()=>{const id=new URLSearchParams(searchStr).get('dockWindow');if(id==='common')m.open('common');},[searchStr]);
  useEffect(()=>{if(new URLSearchParams(searchStr).get('aiConversation'))m.open('ai');},[]);
  useEffect(()=>{if(!aiPanel)return;const close=(event:KeyboardEvent)=>{if(event.key==='Escape'&&!document.querySelector('[role="dialog"]'))setAIPanel(false);};document.addEventListener('keydown',close);return()=>document.removeEventListener('keydown',close);},[aiPanel]);
  useEffect(()=>dock?.attach(target=>{
    if(target.launchMode==='mytool'&&target.selectionId){if(target.catalogGroup){setSelection(prev=>({id:target.selectionId??'',serial:(prev?.serial??0)+1}));m.open('my-tools');}else m.open(`mytool:${target.selectionId}`,{title:target.name,icon:target.icon,route:'/my-tools'});return true;}
    if(target.route){const r=resolveAppLaunch(target.route,window.location.origin,target.explicitAdmin===true);if(r.mode==='window'){if(r.app==='desktop'){m.windows.filter(w=>!w.minimized).forEach(w=>m.minimize(w.windowId));return true;}m.open(r.app,{route:r.route,title:APP_TITLES[r.app]?.[zh?1:0]??target.name,icon:target.icon});return true;}if(r.mode==='external'){window.open(r.route,'_blank','noopener,noreferrer');return true;}if(r.mode==='unavailable'){toast.error(zh?'此入口尚未接入独立 APP 界面':'No standalone app view is connected');return true;}}
    if(target.launchMode==='window'&&target.windowApp){m.open(target.windowApp,{title:target.name,icon:target.icon});return true;}return false;
  }),[dock?.attach,m.open,m.windows,zh]);
  const mine=useUserWallpapers();const [tick,setTick]=useState(()=>Date.now());
  useEffect(()=>{if(p.rotate==='off')return;const id=setInterval(()=>setTick(Date.now()),60000);return()=>clearInterval(id);},[p.rotate]);
  const activeId=rotationPick(p.rotateSet,p.rotate,tick)??p.wallpaper;
  const custom=activeId.startsWith('custom:')?mine.data?.find(w=>`custom:${w.id}`===activeId):undefined;
  const system=WALLPAPERS.find(w=>w.id===activeId)??(activeId.startsWith('custom:')&&mine.isLoading?undefined:WALLPAPERS[0]);
  const wallpaperImage=custom?.url??system?.image??null;const wallpaperClass=custom?'custom':system?.id??'loading';
  useEffect(()=>{if(!q.data)return;const previous=document.documentElement.classList.contains('dark');const media=window.matchMedia('(prefers-color-scheme: dark)');const apply=()=>document.documentElement.classList.toggle('dark',p.theme==='dark'||(p.theme==='system'&&media.matches));apply();media.addEventListener('change',apply);return()=>{media.removeEventListener('change',apply);document.documentElement.classList.toggle('dark',previous);};},[p.theme,q.data]);
  useEffect(()=>{const el=document.documentElement;const accent=`accent-${p.accent}`;el.classList.add(accent);el.classList.toggle('no-motion',!p.animations);return()=>{el.classList.remove(accent,'no-motion');};},[p.accent,p.animations]);
  const save=(patch:Parameters<typeof q.save.mutate>[0])=>q.save.mutateAsync(patch).then(()=>undefined,(e:Error)=>{toast.error(e.message);throw e;});
  const openUrl=(url:string,details:{name?:string;icon?:string|null;explicitAdmin?:boolean;source?:DockSource}={})=>{if(!dock)return false;const r=resolveAppLaunch(url,window.location.origin,details.explicitAdmin===true);if(r.mode==='admin')return false;const target=details.source?dock.targets.find(t=>t.source===details.source?.source&&t.id===details.source?.id):dock.targets.find(t=>t.route===url);dock.open({...target,...(details.source??sourceFor('launch',url,url)),name:details.source?(details.name??target?.name??url):(target?.name??details.name??url),icon:details.icon??target?.icon??null,route:url,launchMode:r.mode==='external'?'external':'route',explicitAdmin:details.explicitAdmin});return true;};
  const launchVerified = async (target: DockTarget): Promise<AppLaunchResult> => {
    if (!dock?.ready || !isVerifiedWindowTarget(target, window.location.origin) || !target.windowApp) return { result: 'unavailable', windowId: null };
    const id = target.windowApp;
    const existed = m.windows.some(w => w.appId === id);
    dock.open(target);
    return new Promise(resolve => {
      let finished = false;
      const observer = new MutationObserver(check);
      const timer = setTimeout(() => finish({ result: 'unavailable', windowId: null }), 10000);
      function finish(result: AppLaunchResult) { if (finished) return; finished = true; clearTimeout(timer); observer.disconnect(); resolve(result); }
      function check() {
        const section = [...document.querySelectorAll<HTMLElement>('[data-desktop-window]')].find(el => el.dataset['desktopWindow'] === id);
        if (section && !section.hidden && section.classList.contains('is-focused') && section.querySelector('[data-app-ready]')) finish({ result: existed ? 'focused' : 'opened', windowId: id });
      }
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
      check();
    });
  };
  return <AppLauncherProvider value={{launchRoute:openUrl,launch:target=>dock?.open(target),launchVerified}}><main className={`desktop-shell wallpaper-${wallpaperClass} dock-at-${p.dockPosition} ${p.dockAutoHide?'dock-autohide':''} ${p.translucent?'windows-translucent':''}`} style={{'--window-blur':`${p.blur}px`} as CSSProperties} onClickCapture={event=>{if(!isPlainLaunch(event)||!(event.target instanceof Element))return;const a=event.target.closest('a');if(!a||a.hasAttribute('download')||a.closest('[data-launch-escape],[data-app-launch]'))return;const url=a.getAttribute('href');if(!url)return;if(openUrl(url,{name:a.textContent?.trim()??url,explicitAdmin:a.hasAttribute('data-admin-launch')})){event.preventDefault();event.stopPropagation();}}}>
    <AILaunchBridge/>
    <div className={`desktop-wallpaper fit-${p.fit} pos-${p.position}`} aria-hidden="true" style={wallpaperImage?{backgroundImage:`url("${wallpaperImage}")`}:undefined}/>
    <ContextMenu><ContextMenuTrigger asChild disabled={!p.desktopMenu}><div className="desktop-blank" aria-label={zh?'桌面':'Desktop'}/></ContextMenuTrigger><ContextMenuContent className="z-[300]" onPointerUpCapture={event=>{if(event.button!==0)event.stopPropagation();}}><ContextMenuItem onSelect={()=>m.open('settings')}>{zh?'更换壁纸':'Change wallpaper'}</ContextMenuItem>{(['directory','common','favorites'] as const).map(app=><ContextMenuItem key={app} onSelect={()=>m.open(app)}>{APP_TITLES[app]?.[zh?1:0]??app}</ContextMenuItem>)}<ContextMenuSeparator/><ContextMenuItem onSelect={()=>window.location.reload()}>{zh?'刷新桌面':'Refresh desktop'}</ContextMenuItem><ContextMenuItem onSelect={()=>m.open('settings')}>{zh?'桌面设置':'Desktop settings'}</ContextMenuItem></ContextMenuContent></ContextMenu>
    <DesktopTopBar city={p.city} clock={p} onSettings={()=>m.open('settings')} onAI={()=>setAIPanel(v=>!v)}/>
    {q.isError&&<p role="alert" className="absolute left-4 top-16 text-xs text-destructive">{zh?'桌面偏好读取失败':'Desktop preferences unavailable'}</p>}
    <div className="desktop-window-area">{m.windows.map(w=><DesktopWindow key={w.windowId} state={w} title={w.title??APP_TITLES[w.appId]?.[zh?1:0]??w.appId} manager={m}><Suspense fallback={<div className="p-8 text-sm text-muted-foreground">{t('common.loading')}</div>}>
      <span hidden data-app-ready={w.appId}/>
      {w.appId==='directory'&&<Directory embedded/>}
      {(['common','favorites','recent'] as string[]).includes(w.appId)&&<div className="p-4"><Software view={w.appId as 'common'|'favorites'|'recent'}/></div>}
      {w.appId==='settings'&&<Settings preferences={p} save={save}/>}
      {w.appId==='account'&&<div className="p-6"><Account/><div className="mt-5 flex gap-2"><Button asChild variant="outline"><Link to="/app/settings">{zh?'查看账户':'Account settings'}</Link></Button><Button variant="outline" onClick={async()=>{const {error}=await supabase.auth.signOut();if(error){toast.error(error.message);return;}await navigate({to:'/login'});}}><LogOut/>{zh?'退出登录':'Sign out'}</Button></div></div>}
      {w.appId==='drive'&&<div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center"><HardDrive className="size-12 text-muted-foreground"/><h2 className="text-lg font-semibold">{t('work.privateDrive')}</h2><p className="max-w-sm text-sm text-muted-foreground">{t('work.privatePending')}</p></div>}
      {w.appId==='my-tools'&&<MyTools dockSelection={selection}/>}
      <DesktopAppView state={w}/>
    </Suspense></DesktopWindow>)}</div>
    <DesktopDock manager={m} sites={sites} preferences={p} onOpenUrl={openUrl}/>
    {aiPanel&&<aside className="desktop-ai-panel glass-panel" aria-label={zh?'AI 快捷面板':'AI quick panel'}><AiPage embedded compact onExpand={()=>{m.open('ai');setAIPanel(false);}} onClose={()=>setAIPanel(false)}/></aside>}
  </main></AppLauncherProvider>;
}
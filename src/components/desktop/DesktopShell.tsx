import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { HardDrive, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuSeparator } from '@/components/ui/context-menu';
import { GlobalSearch } from '@/components/toolbox/global-search';
import { useDesktopPreferences } from '@/hooks/use-desktop-preferences';
import { useDesktopWindows } from '@/hooks/use-desktop-windows';
import { useDirectorySites } from '@/hooks/use-web-directory';
import { useLanguage, useT } from '@/i18n';
import { supabase } from '@/integrations/supabase/client';
import { DesktopTopBar } from './DesktopTopBar';
import { DesktopWindow } from './DesktopWindow';
import { DesktopDock, APP_TITLES } from './DesktopDock';
import { WALLPAPERS } from './wallpapers';
import type { DesktopApp } from '@/lib/desktop/window-policy';
import { useDock } from '@/hooks/use-dock';

const Directory=lazy(()=>import('@/components/webdirectory/WebDirectory').then(m=>({default:m.WebDirectory})));
const Software=lazy(()=>import('@/components/webdirectory/software-workspace').then(m=>({default:m.SoftwareWorkspace})));
const Settings=lazy(()=>import('./DesktopSettings').then(m=>({default:m.DesktopSettings})));
const Account=lazy(()=>import('./AccountPage').then(m=>({default:m.AccountPage})));
const MyTools=lazy(()=>import('@/components/my-tools/MyToolsBrowser').then(m=>({default:m.MyToolsBrowser})));
const URL_APPS:Record<string,DesktopApp>={'/app/resources':'directory','/app/favorites':'favorites','/app/recent':'recent','/app/private-drive':'drive','/app/settings':'settings','/app/account':'account','/my-tools':'my-tools'};
export function DesktopShell(){
  const m=useDesktopWindows();const q=useDesktopPreferences();const p=q.preferences;const {sites}=useDirectorySites();const {language}=useLanguage();const zh=language==='zh-CN';const t=useT();const navigate=useNavigate();
  const dock=useDock();const [selection,setSelection]=useState<{id:string;serial:number}|null>(null);
  const searchStr=useRouterState({select:s=>s.location.searchStr});
  useEffect(()=>{const id=new URLSearchParams(searchStr).get('dockWindow');if(id==='common')m.open('common');},[searchStr]);
  useEffect(()=>dock?.attach(target=>{if(target.launchMode==='mytool'&&target.selectionId){setSelection(prev=>({id:target.selectionId??'',serial:(prev?.serial??0)+1}));m.open('my-tools');return true;}if(target.launchMode==='window'&&target.windowApp){m.open(target.windowApp);return true;}return false;}),[dock?.attach,m.open]);
  const wallpaper=WALLPAPERS.find(w=>w.id===p.wallpaper)??WALLPAPERS[0];
  useEffect(()=>{if(!q.data)return;const previous=document.documentElement.classList.contains('dark');const media=window.matchMedia('(prefers-color-scheme: dark)');const apply=()=>document.documentElement.classList.toggle('dark',p.theme==='dark'||(p.theme==='system'&&media.matches));apply();media.addEventListener('change',apply);return()=>{media.removeEventListener('change',apply);document.documentElement.classList.toggle('dark',previous);};},[p.theme,q.data]);
  const save=(patch:Parameters<typeof q.save.mutate>[0])=>q.save.mutate(patch,{onError:(e:Error)=>toast.error(e.message)});
  const openUrl=(url:string)=>{const app=URL_APPS[url];if(!app)return false;m.open(app);return true;};
  return <main className={`desktop-shell wallpaper-${p.wallpaper}`}>
    <div className={`desktop-wallpaper fit-${p.fit}`} aria-hidden="true">{wallpaper?.image&&<img src={wallpaper.image} alt="" width={1920} height={1088} decoding="async"/>}</div>
    <ContextMenu><ContextMenuTrigger asChild><div className="desktop-blank" aria-label={zh?'桌面':'Desktop'}/></ContextMenuTrigger><ContextMenuContent className="z-[300]" onPointerUpCapture={event=>{if(event.button!==0)event.stopPropagation();}}><ContextMenuItem onSelect={()=>m.open('settings')}>{zh?'更换壁纸':'Change wallpaper'}</ContextMenuItem>{(['directory','common','favorites'] as const).map(app=><ContextMenuItem key={app} onSelect={()=>m.open(app)}>{APP_TITLES[app][zh?1:0]}</ContextMenuItem>)}<ContextMenuSeparator/><ContextMenuItem onSelect={()=>window.location.reload()}>{zh?'刷新桌面':'Refresh desktop'}</ContextMenuItem><ContextMenuItem onSelect={()=>m.open('settings')}>{zh?'桌面设置':'Desktop settings'}</ContextMenuItem></ContextMenuContent></ContextMenu>
    <DesktopTopBar city={p.city} onSettings={()=>m.open('settings')}/>
    <div className="desktop-search"><GlobalSearch/></div>
    {q.isError&&<p role="alert" className="absolute left-4 top-16 text-xs text-destructive">{zh?'桌面偏好读取失败':'Desktop preferences unavailable'}</p>}
    <div className="desktop-window-area">{m.windows.map(w=><DesktopWindow key={w.windowId} state={w} title={APP_TITLES[w.appId][zh?1:0]??w.appId} manager={m}><Suspense fallback={<div className="p-8 text-sm text-muted-foreground">{t('common.loading')}</div>}>
      {w.appId==='directory'&&<Directory embedded/>}
      {(['common','favorites','recent'] as string[]).includes(w.appId)&&<div className="p-4"><Software view={w.appId as 'common'|'favorites'|'recent'}/></div>}
      {w.appId==='settings'&&<Settings preferences={p} save={save}/>}
      {w.appId==='account'&&<div className="p-6"><Account/><div className="mt-5 flex gap-2"><Button asChild variant="outline"><Link to="/app/settings">{zh?'查看账户':'Account settings'}</Link></Button><Button variant="outline" onClick={async()=>{const {error}=await supabase.auth.signOut();if(error){toast.error(error.message);return;}await navigate({to:'/login'});}}><LogOut/>{zh?'退出登录':'Sign out'}</Button></div></div>}
      {w.appId==='drive'&&<div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center"><HardDrive className="size-12 text-muted-foreground"/><h2 className="text-lg font-semibold">{t('work.privateDrive')}</h2><p className="max-w-sm text-sm text-muted-foreground">{t('work.privatePending')}</p></div>}
      {w.appId==='my-tools'&&<MyTools dockSelection={selection}/>}
    </Suspense></DesktopWindow>)}</div>
    <DesktopDock manager={m} sites={sites} preferences={p} onOpenUrl={openUrl}/>
  </main>;
}
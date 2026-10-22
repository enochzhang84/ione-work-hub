import { useState } from 'react';
import { Globe, LayoutGrid, Star, Clock, HardDrive, Grip, Settings, CircleUser } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from '@/components/ui/context-menu';
import { QuickApps } from '@/components/webdirectory/quick-apps';
import type { DirectorySite } from '@/hooks/use-web-directory';
import { useLanguage } from '@/i18n';
import type { useDesktopWindows } from '@/hooks/use-desktop-windows';
import type { DesktopPreferences } from '@/lib/desktop/preferences';
import { DOCK_APPS } from '@/lib/desktop/window-policy';
const ICONS = {directory:Globe,common:LayoutGrid,favorites:Star,recent:Clock,drive:HardDrive,shortcuts:Grip,settings:Settings,account:CircleUser};
export const APP_TITLES = {directory:['Web Directory','网站大全'],common:['Common Software','常用软件'],favorites:['Favorites','收藏夹'],recent:['Recent','最近使用'],drive:['Private Drive','私人云盘'],shortcuts:['Quick Apps','快捷方式'],settings:['Settings','设置'],account:['Account','登录信息'],'my-tools':['My Tools','我的工具']};
export function DesktopDock({ manager:m, sites, preferences:p, onOpenUrl }: { manager:ReturnType<typeof useDesktopWindows>; sites:DirectorySite[]; preferences:DesktopPreferences; onOpenUrl:(url:string)=>boolean }) {
  const {language}=useLanguage();const zh=language==='zh-CN';const [hover,setHover]=useState<number|null>(null);
  return <nav aria-label="Desktop Dock" className="desktop-dock glass-panel" style={{'--dock-size':`${p.dockSize}px`} as React.CSSProperties} onMouseLeave={()=>setHover(null)}>
    {DOCK_APPS.map((app,i)=>{const Icon=ICONS[app];const name=APP_TITLES[app][zh?1:0]; const state=m.windows.find(w=>w.appId===app);const scale=p.magnify&&hover!==null?(hover===i?1.19:Math.abs(hover-i)===1?1.06:1):1;
      const trigger=<Button size="icon" variant="ghost" aria-label={name} title={name} className={`desktop-dock-icon dock-${app}`} style={{transform:`scale(${scale})`}} onMouseEnter={()=>setHover(i)} onFocus={()=>setHover(i)} onClick={app==='shortcuts'?undefined:()=>m.open(app)}><Icon strokeWidth={1.8}/><span className="dock-tooltip">{name}</span>{state?<span className={`dock-indicator ${state.minimized?'is-minimized':''}`}/>:null}</Button>;
      if(app==='shortcuts')return <QuickApps key={app} sites={sites} trigger={trigger} onDesktopOpen={onOpenUrl}/>;
      return <ContextMenu key={app}><ContextMenuTrigger asChild>{trigger}</ContextMenuTrigger><ContextMenuContent className="z-[300]" onPointerUpCapture={event=>{if(event.button!==0)event.stopPropagation();}}><ContextMenuItem onSelect={()=>m.open(app)}>{zh?'打开':'Open'}</ContextMenuItem>{state&&<><ContextMenuItem onSelect={()=>state.minimized?m.open(app):m.minimize(state.windowId)}>{state.minimized?(zh?'恢复':'Restore'):(zh?'最小化':'Minimize')}</ContextMenuItem><ContextMenuItem onSelect={()=>m.close(state.windowId)}>{zh?'关闭窗口':'Close window'}</ContextMenuItem></>}</ContextMenuContent></ContextMenu>;
    })}
  </nav>;
}
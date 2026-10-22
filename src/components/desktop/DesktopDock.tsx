import { useRef, useState, type CSSProperties } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from '@/components/ui/context-menu';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { ToolIcon } from '@/components/toolbox/icon';
import { SiteIcon } from '@/components/webdirectory/site-icon';
import type { DirectorySite } from '@/hooks/use-web-directory';
import type { useDesktopWindows } from '@/hooks/use-desktop-windows';
import type { DesktopPreferences } from '@/lib/desktop/preferences';
import { useDock } from '@/hooks/use-dock';
import { dockGroups, dockWindow, type DockTarget } from '@/lib/desktop/dock-policy';
import { useDockLabels } from '@/lib/desktop/dock-labels';
import { DesktopConsole } from './DesktopConsole';
export { APP_TITLES } from '@/lib/desktop/dock-policy';

export function DesktopDock({ manager:m, sites, preferences:p, onOpenUrl }: { manager:ReturnType<typeof useDesktopWindows>; sites:DirectorySite[]; preferences:DesktopPreferences; onOpenUrl:(url:string)=>boolean }) {
  const dock=useDock();const l=useDockLabels();const [hover,setHover]=useState<string|null>(null);const drag=useRef<string|null>(null);
  if(!dock)return null;
  const groups=dockGroups(dock.targets,dock.pins,m.windows);
  const render=(target:DockTarget,area:'default'|'custom'|'running')=>{
    const state=dockWindow(target,m.windows);const name=target.name;const custom=area==='custom';
    const index=groups.custom.findIndex(t=>t.appId===target.appId);
    const actions=[{label:state?(state.minimized?l.restore:l.activate):l.open,run:()=>dock.open(target),disabled:false},...(state&&!state.minimized?[{label:l.minimize,run:()=>m.minimize(state.windowId),disabled:false}]:[]),...(area!=='default'?[{label:custom?l.unpin:l.keep,run:()=>dock.toggle(target),disabled:dock.pending||!dock.ready}]:[]),...(custom?[{label:l.previous,run:()=>{const t=groups.custom[index-1];if(t)dock.reorder(target.appId,t.appId);},disabled:index===0||dock.pending},{label:l.next,run:()=>{const t=groups.custom[index+1];if(t)dock.reorder(target.appId,t.appId);},disabled:index===groups.custom.length-1||dock.pending}]:[]),{label:l.info,run:()=>dock.info(target),disabled:false},...(state?[{label:l.close,run:()=>m.close(state.windowId),disabled:false}]:[])];
    const icon=target.launchMode==='external'?<SiteIcon name={name} url={target.route??''} iconUrl={target.icon} className="size-8 rounded-lg"/>:target.source==='mytool'?<span className="text-2xl">{target.icon??'🧰'}</span>:<ToolIcon name={target.icon} className="size-7"/>;
    return <ContextMenu key={target.appId}><ContextMenuTrigger asChild><div className="dock-item group" data-dock-id={target.appId} data-dock-area={area} draggable={custom&&!dock.pending} onDragStart={e=>{drag.current=target.appId;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',target.appId);}} onDragEnd={()=>{drag.current=null;}} onDragOver={e=>{if(custom&&drag.current)e.preventDefault();}} onDrop={e=>{e.preventDefault();if(custom&&drag.current)dock.reorder(drag.current,target.appId);drag.current=null;}}>
      <Button size="icon" variant="ghost" aria-label={name} title={name} className={`desktop-dock-icon dock-${target.windowApp??'custom'}`} style={{transform:p.magnify&&hover===target.appId?'scale(1.12)':undefined}} onMouseEnter={()=>setHover(target.appId)} onFocus={()=>setHover(target.appId)} onClick={()=>dock.open(target)}>{icon}<span className="dock-tooltip">{name}</span>{state&&<span aria-label={state.minimized?l.minimize:l.activate} className={`dock-indicator ${state.minimized?'is-minimized':''}`}/>}</Button>
      <DropdownMenu><DropdownMenuTrigger asChild><Button size="icon" variant="ghost" aria-label={`${name} · ${l.more}`} className="dock-item-more"><MoreHorizontal className="size-3"/></Button></DropdownMenuTrigger><DropdownMenuContent className="z-[400]" side="top" onPointerUpCapture={e=>{if(e.button!==0)e.stopPropagation();}}>{actions.map(a=><DropdownMenuItem key={a.label} disabled={a.disabled} onSelect={a.run}>{a.label}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
    </div></ContextMenuTrigger><ContextMenuContent className="z-[400]" onPointerUpCapture={e=>{if(e.button!==0)e.stopPropagation();}}>{actions.map(a=><ContextMenuItem key={a.label} disabled={a.disabled} onSelect={a.run}>{a.label}</ContextMenuItem>)}</ContextMenuContent></ContextMenu>;
  };
  return <nav aria-label="Desktop Dock" className="desktop-dock glass-panel" style={{'--dock-size':`${p.dockSize}px`} as CSSProperties} onMouseLeave={()=>setHover(null)}><div className="dock-app-strip">{groups.defaults.map(t=>render(t,'default'))}{groups.custom.map(t=>render(t,'custom'))}{groups.running.length>0&&<><span className="dock-separator" role="separator"/>{groups.running.map(t=>render(t,'running'))}</>}</div><span className="dock-separator" role="separator"/><DesktopConsole sites={sites} onOpenUrl={onOpenUrl}/></nav>;
}
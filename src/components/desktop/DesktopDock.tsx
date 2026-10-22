import { Fragment, useRef, useState, type CSSProperties } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuSeparator } from '@/components/ui/context-menu';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { ToolIcon } from '@/components/toolbox/icon';
import { SiteIcon } from '@/components/webdirectory/site-icon';
import type { DirectorySite } from '@/hooks/use-web-directory';
import type { useDesktopWindows } from '@/hooks/use-desktop-windows';
import type { DesktopPreferences } from '@/lib/desktop/preferences';
import { useDock } from '@/hooks/use-dock';
import { dockGroups, dockWindow, type DockTarget } from '@/lib/desktop/dock-policy';
import { useDockLabels } from '@/lib/desktop/dock-labels';
import { DesktopConsole } from './DesktopConsole';
import { AddShortcutDialog, type EditingLink } from './AddShortcutDialog';
import { isLinkPin } from '@/lib/desktop/dock-policy';
import { useCommonSoftware, useSetCommonSoftware } from '@/hooks/use-software-workspace';
import { useResourceFavorites, useToggleResourceFavorite } from '@/hooks/use-resources';
import { useFavorites, useToggleFavorite } from '@/hooks/use-workspace';
import { useLanguage } from '@/i18n';
import { toast } from 'sonner';
import { useDesktopPreferences } from '@/hooks/use-desktop-preferences';
import { DEFAULT_DESKTOP } from '@/lib/desktop/preferences';
import assistantIcon from '@/assets/ai-assistant.png';
import { ContextMenuCheckboxItem, ContextMenuSub, ContextMenuSubTrigger, ContextMenuSubContent, ContextMenuRadioGroup, ContextMenuRadioItem } from '@/components/ui/context-menu';
export { APP_TITLES } from '@/lib/desktop/dock-policy';

export function DesktopDock({ manager:m, sites, preferences:p, onOpenUrl }: { manager:ReturnType<typeof useDesktopWindows>; sites:DirectorySite[]; preferences:DesktopPreferences; onOpenUrl:(url:string)=>boolean }) {
  const dock=useDock();const l=useDockLabels();const [hover,setHover]=useState<string|null>(null);const drag=useRef<string|null>(null);
  const {language}=useLanguage();const zh=language==='zh-CN';
  const common=useCommonSoftware();const setCommon=useSetCommonSoftware();const resFav=useResourceFavorites();const toggleRes=useToggleResourceFavorite();const toolFav=useFavorites();const toggleTool=useToggleFavorite();
  const prefs=useDesktopPreferences();const [adding,setAdding]=useState(false);const [editing,setEditing]=useState<EditingLink|null>(null);
  const fail=(e:Error)=>toast.error(e.message);
  if(!dock)return null;
  const groups=dockGroups(dock.targets,dock.pins,m.windows);
  const dataActions=(target:DockTarget)=>{
    const out:{label:string;run:()=>void;disabled:boolean;sep?:boolean}[]=[];
    const site=target.source==='site'?sites.find(s=>s.key===target.id):target.launchMode==='external'?sites.find(s=>s.url===target.route):undefined;
    if(site){const inCommon=common.keys.includes(site.key);out.push({label:inCommon?(zh?'从常用软件移除':'Remove from Common Software'):(zh?'添加到常用软件':'Add to Common Software'),run:()=>setCommon.mutate({site,added:!inCommon},{onError:fail}),disabled:setCommon.isPending,sep:true});
      if(site.source==='public'){const fav=(resFav.data??[]).includes(site.id);out.push({label:fav?(zh?'从收藏夹移除':'Remove from Favorites'):(zh?'添加到收藏夹':'Add to Favorites'),run:()=>toggleRes.mutate({id:site.id,isFavorite:fav},{onError:fail}),disabled:toggleRes.isPending});}}
    else if(target.source==='tool'){const fav=(toolFav.data??[]).includes(target.id);out.push({label:fav?(zh?'从收藏夹移除':'Remove from Favorites'):(zh?'添加到收藏夹':'Add to Favorites'),run:()=>toggleTool.mutate({slug:target.id,isFavorite:fav},{onError:fail}),disabled:toggleTool.isPending,sep:true});}
    if(target.source==='link'){const pin=dock.pins.find(x=>x.appId===target.appId);if(pin&&isLinkPin(pin))out.push({label:zh?'编辑快捷方式…':'Edit shortcut…',run:()=>setEditing({appId:pin.appId,name:pin.name,url:pin.url}),disabled:dock.pending||!dock.ready,sep:true});}
    return out;
  };
  const render=(target:DockTarget,area:'default'|'custom'|'running')=>{
    const state=dockWindow(target,m.windows);const name=target.name;const custom=area==='custom';
    const index=groups.custom.findIndex(t=>t.appId===target.appId);
    const activate=()=>{if(state){m.focus(state.windowId);m.open(state.appId);}else dock.open(target);};
    const actions=[{label:state?(state.minimized?l.restore:l.activate):l.open,run:activate,disabled:false},...(state&&!state.minimized?[{label:l.minimize,run:()=>m.minimize(state.windowId),disabled:false}]:[]),...(area!=='default'?[{label:custom?l.unpin:l.keep,run:()=>dock.toggle(target),disabled:dock.pending||!dock.ready}]:[]),...(custom?[{label:l.previous,run:()=>{const t=groups.custom[index-1];if(t)dock.reorder(target.appId,t.appId);},disabled:index===0||dock.pending},{label:l.next,run:()=>{const t=groups.custom[index+1];if(t)dock.reorder(target.appId,t.appId);},disabled:index===groups.custom.length-1||dock.pending}]:[]),...dataActions(target),{label:l.info,run:()=>dock.info(target),disabled:false,sep:true},...(state?[{label:l.close,run:()=>m.close(state.windowId),disabled:false}]:[])];
    const icon=target.windowApp==='ai'?<img src={assistantIcon} alt="" width={40} height={40} className="size-10 object-contain"/>:target.launchMode==='external'?<SiteIcon name={name} url={target.route??''} iconUrl={target.icon} className="size-8 rounded-lg"/>:target.source==='mytool'?<span className="text-2xl">{target.icon??'🧰'}</span>:<ToolIcon name={target.icon} className="size-7"/>;
    return <ContextMenu key={target.appId}><ContextMenuTrigger asChild disabled={!p.dockMenu}><div onContextMenu={e=>e.stopPropagation()} className="dock-item group" data-dock-id={target.appId} data-dock-area={area} draggable={custom&&!dock.pending} onDragStart={e=>{drag.current=target.appId;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',target.appId);}} onDragEnd={()=>{drag.current=null;}} onDragOver={e=>{if(custom&&drag.current)e.preventDefault();}} onDrop={e=>{e.preventDefault();if(custom&&drag.current)dock.reorder(drag.current,target.appId);drag.current=null;}}>
      <Button size="icon" variant="ghost" aria-label={name} title={name} className={`desktop-dock-icon dock-${target.windowApp??'custom'}`} style={{transform:p.magnify&&hover===target.appId?'scale(1.12)':undefined}} onMouseEnter={()=>setHover(target.appId)} onFocus={()=>setHover(target.appId)} onClick={activate}>{icon}<span className="dock-tooltip">{name}</span>{state&&<span aria-label={state.minimized?l.minimize:l.activate} className={`dock-indicator ${state.minimized?'is-minimized':''}`}/>}</Button>
      <DropdownMenu><DropdownMenuTrigger asChild><Button size="icon" variant="ghost" aria-label={`${name} · ${l.more}`} className="dock-item-more"><MoreHorizontal className="size-3"/></Button></DropdownMenuTrigger><DropdownMenuContent className="dock-menu z-[400]" side="top" collisionPadding={8} onPointerUpCapture={e=>{if(e.button!==0)e.stopPropagation();}}>{actions.map(a=><Fragment key={a.label}>{'sep' in a&&a.sep&&<DropdownMenuSeparator/>}<DropdownMenuItem disabled={a.disabled} onSelect={a.run}>{a.label}</DropdownMenuItem></Fragment>)}</DropdownMenuContent></DropdownMenu>
    </div></ContextMenuTrigger><ContextMenuContent className="dock-menu z-[400]" collisionPadding={8} onPointerUpCapture={e=>{if(e.button!==0)e.stopPropagation();}}>{actions.map(a=><Fragment key={a.label}>{'sep' in a&&a.sep&&<ContextMenuSeparator/>}<ContextMenuItem disabled={a.disabled} onSelect={a.run}>{a.label}</ContextMenuItem></Fragment>)}</ContextMenuContent></ContextMenu>;
  };
  const savePref=(patch:Parameters<typeof prefs.save.mutate>[0])=>prefs.save.mutate(patch,{onError:fail});
  return <><ContextMenu><ContextMenuTrigger asChild disabled={!p.dockMenu}><nav aria-label="Desktop Dock" className="desktop-dock glass-panel" style={{'--dock-size':`${p.dockSize}px`,'--dock-gap':`${p.dockGap}px`,'--dock-opacity':`${p.dockOpacity}%`} as CSSProperties} onMouseLeave={()=>setHover(null)}><div className="dock-app-strip">{groups.defaults.map(t=>render(t,'default'))}{groups.custom.map(t=>render(t,'custom'))}{groups.running.length>0&&<><span className="dock-separator" role="separator"/>{groups.running.map(t=>render(t,'running'))}</>}</div><span className="dock-separator" role="separator"/><DesktopConsole sites={sites} onOpenUrl={onOpenUrl}/></nav></ContextMenuTrigger>
    <ContextMenuContent className="dock-menu z-[400]" collisionPadding={8} onPointerUpCapture={e=>{if(e.button!==0)e.stopPropagation();}}>
      <ContextMenuItem disabled={!dock.ready} onSelect={()=>setAdding(true)}>{zh?'添加快捷方式…':'Add shortcut…'}</ContextMenuItem>
      <ContextMenuItem onSelect={()=>m.open('settings')}>{zh?'Dock 设置…':'Dock settings…'}</ContextMenuItem>
      <ContextMenuCheckboxItem checked={p.dockAutoHide} disabled={prefs.save.isPending} onCheckedChange={v=>savePref({dockAutoHide:v===true})}>{zh?'自动隐藏 Dock':'Auto-hide Dock'}</ContextMenuCheckboxItem>
      <ContextMenuSeparator/>
      <ContextMenuSub><ContextMenuSubTrigger>{zh?'图标大小':'Icon size'}</ContextMenuSubTrigger><ContextMenuSubContent className="dock-menu z-[410]"><ContextMenuRadioGroup value={String(p.dockSize)} onValueChange={v=>savePref({dockSize:Number(v)})}>{[[40,zh?'小':'Small'],[48,zh?'中':'Medium'],[52,zh?'默认':'Default'],[56,zh?'大':'Large']].map(([v,n])=><ContextMenuRadioItem key={v} value={String(v)} disabled={prefs.save.isPending}>{n}</ContextMenuRadioItem>)}</ContextMenuRadioGroup></ContextMenuSubContent></ContextMenuSub>
      <ContextMenuCheckboxItem checked={p.magnify} disabled={prefs.save.isPending} onCheckedChange={v=>savePref({magnify:v===true})}>{zh?'悬停放大':'Magnification'}</ContextMenuCheckboxItem>
      <ContextMenuSeparator/>
      <ContextMenuItem disabled={prefs.save.isPending} onSelect={()=>savePref({dockSize:DEFAULT_DESKTOP.dockSize,magnify:DEFAULT_DESKTOP.magnify,dockPosition:DEFAULT_DESKTOP.dockPosition,dockAutoHide:DEFAULT_DESKTOP.dockAutoHide,dockGap:DEFAULT_DESKTOP.dockGap,dockOpacity:DEFAULT_DESKTOP.dockOpacity})}>{zh?'恢复默认布局':'Restore default layout'}</ContextMenuItem>
    </ContextMenuContent></ContextMenu>
    <AddShortcutDialog open={adding||!!editing} editing={editing} onOpenChange={v=>{if(!v){setAdding(false);setEditing(null);}}}/></>;
}
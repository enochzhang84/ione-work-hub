import { useState } from 'react';
import { Grip, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { QuickApps } from '@/components/webdirectory/quick-apps';
import { ToolIcon } from '@/components/toolbox/icon';
import { useDock } from '@/hooks/use-dock';
import { useDockLabels } from '@/lib/desktop/dock-labels';
import type { DirectorySite } from '@/hooks/use-web-directory';
import type { DesktopApp } from '@/lib/desktop/window-policy';
export function DesktopConsole({ sites, onOpenUrl }: { sites: DirectorySite[]; onOpenUrl: (url: string) => boolean }) {
  const [open, setOpen] = useState(false); const [shortcuts, setShortcuts] = useState(false); const dock = useDock(); const l = useDockLabels();
  return <Popover open={open} onOpenChange={value=>{setOpen(value);if(!value)setShortcuts(false);}}><PopoverTrigger asChild><Button variant="ghost" size="icon" aria-label={l.console} title={l.console} className="desktop-dock-icon dock-shortcuts"><Grip/><span className="dock-tooltip">{l.console}</span></Button></PopoverTrigger><PopoverContent side="top" align="end" sideOffset={16} className="glass-panel z-[300] w-[372px] max-w-[calc(100vw-2rem)] rounded-2xl p-3" data-console-panel>
    <header className="mb-2 flex items-center gap-2 px-2 py-1">{shortcuts&&<Button variant="ghost" size="icon" className="size-7" aria-label={l.console} onClick={()=>setShortcuts(false)}><ChevronLeft/></Button>}<h2 className="text-sm font-semibold">{shortcuts?l.shortcuts:l.console}</h2></header>
    {shortcuts?<QuickApps sites={sites} inline onDesktopOpen={url=>{setOpen(false);setShortcuts(false);return onOpenUrl(url);}} onLaunch={()=>{setOpen(false);setShortcuts(false);}}/>:<div className="grid grid-cols-2 gap-1"><Button variant="ghost" className="h-14 justify-start gap-3" onClick={()=>setShortcuts(true)}><Grip className="size-5"/>{l.shortcuts}</Button>{(['common','favorites','recent','settings','my-tools','account'] as DesktopApp[]).map(id=>{const target=dock?.targets.find(t=>t.source==='system'&&t.id===id);return target?<Button key={id} variant="ghost" className="h-14 min-w-0 justify-start gap-3 text-xs" onClick={()=>{setOpen(false);dock?.open(target);}}><ToolIcon name={target.icon} className="size-5 shrink-0"/><span className="break-words text-left">{target.name}</span></Button>:null;})}</div>}
  </PopoverContent></Popover>;
}
import type { ReactNode } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@/components/ui/context-menu';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { useDock } from '@/hooks/use-dock';
import { DEFAULT_DOCK_APPS, type DockTarget } from '@/lib/desktop/dock-policy';
import { useDockLabels } from '@/lib/desktop/dock-labels';
export function DockItemMenu({ target, children, onOpen }: { target: DockTarget; children: ReactNode; onOpen: () => void }) {
  const dock = useDock(); const l = useDockLabels();
  const system = DEFAULT_DOCK_APPS.some(id => target.appId === `system:${id}`);
  const actions = [{ label: l.open, run: onOpen, disabled: false }, ...(system ? [] : [{ label: dock?.isPinned(target) ? l.unpin : l.pin, run: () => dock?.toggle(target), disabled: !dock?.ready || dock.pending }]), { label: l.info, run: () => dock?.info(target), disabled: false }];
  if (!dock) return children;
  return <ContextMenu><ContextMenuTrigger asChild><div className="group relative min-w-0" data-dock-source={target.appId}>{children}
    <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`${target.name} · ${l.more}`} className="absolute right-0 top-0 z-10 size-6 rounded-full bg-card text-muted-foreground md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100" onClick={e => e.stopPropagation()}><MoreHorizontal className="size-3"/></Button></DropdownMenuTrigger><DropdownMenuContent className="z-[400]" onPointerUpCapture={e => { if(e.button!==0)e.stopPropagation(); }}>{actions.map(a=><DropdownMenuItem key={a.label} disabled={a.disabled} onSelect={a.run}>{a.label}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
  </div></ContextMenuTrigger><ContextMenuContent className="z-[400]" onPointerUpCapture={e=>{if(e.button!==0)e.stopPropagation();}}>{actions.map(a=><ContextMenuItem key={a.label} disabled={a.disabled} onSelect={a.run}>{a.label}</ContextMenuItem>)}</ContextMenuContent></ContextMenu>;
}
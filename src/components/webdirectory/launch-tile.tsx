import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useT } from "@/i18n";
import { useAppLauncher } from '@/hooks/use-app-launcher';
import { isPlainLaunch } from '@/lib/desktop/app-launch-policy';
import type { MouseEvent } from 'react';
import type { DockSource } from '@/lib/desktop/dock-policy';

export type LaunchAction = { label: string; run: () => void; destructive?: boolean; disabled?: boolean };
export function LaunchTile({ name, icon, href, source, onOpen, actions }: {
  name: string; icon: ReactNode; href: string; source?: DockSource; onOpen?: () => void; actions: LaunchAction[];
}) {
  const t = useT();
  const launcher=useAppLauncher();
  const open=(e:MouseEvent)=>{if(launcher&&isPlainLaunch(e)&&launcher.launchRoute(href,{name,...(source?{source}:{})})){e.preventDefault();return;}onOpen?.();};
  const external = /^https?:/i.test(href);
  const inner = <>{icon}<span className="line-clamp-2 w-full break-words text-xs font-medium leading-4">{name}</span></>;
  const tileClass = "flex h-[108px] min-w-0 flex-col items-center gap-2 rounded-xl px-1 py-3 text-center transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return <ContextMenu>
    <ContextMenuTrigger asChild>
      <div className="group relative min-w-0">
        {external ? <a data-app-launch href={href} target="_blank" rel="noopener noreferrer" onClick={open} className={tileClass}>{inner}</a> : <Link data-app-launch to={href} onClick={open} className={tileClass}>{inner}</Link>}
        <DropdownMenu><DropdownMenuTrigger asChild>
          <Button size="icon" variant="ghost" aria-label={`${name} · ${t("wd.more")}`} className="absolute right-0 top-0 size-6 rounded-full bg-card text-muted-foreground md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100"><MoreHorizontal /></Button>
        </DropdownMenuTrigger><DropdownMenuContent align="end" className="z-[400]" onPointerUpCapture={e=>{if(e.button!==0)e.stopPropagation();}}>{actions.map(a => <DropdownMenuItem key={a.label} disabled={a.disabled??false} onSelect={a.run} className={a.destructive ? "text-destructive" : undefined}>{a.label}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
      </div>
    </ContextMenuTrigger>
    <ContextMenuContent className="z-[400]" onPointerUpCapture={e=>{if(e.button!==0)e.stopPropagation();}}>{actions.map(a => <ContextMenuItem key={a.label} disabled={a.disabled??false} onSelect={a.run} className={a.destructive ? "text-destructive" : undefined}>{a.label}</ContextMenuItem>)}</ContextMenuContent>
  </ContextMenu>;
}
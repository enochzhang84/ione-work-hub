import { useRef, type ReactNode, type PointerEvent } from 'react';
import { Maximize2, Minus, X, Grip } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Bounds, DesktopWindow as WindowState } from '@/lib/desktop/window-policy';
import type { useDesktopWindows } from '@/hooks/use-desktop-windows';

export function DesktopWindow({ state: w, title, manager: m, children }: { state: WindowState; title: string; manager: ReturnType<typeof useDesktopWindows>; children: ReactNode }) {
  const gesture = useRef<{ x: number; y: number; bounds: Bounds; resize: boolean } | null>(null);
  const start = (e: PointerEvent<HTMLElement>, resize: boolean) => {
    if (w.maximized || e.button !== 0 || (e.target instanceof Element && e.target.closest('button') && !resize)) return;
    m.focus(w.windowId); gesture.current = { x: e.clientX, y: e.clientY, bounds: { x:w.x,y:w.y,width:w.width,height:w.height }, resize }; e.currentTarget.setPointerCapture(e.pointerId); e.preventDefault();
  };
  const move = (e: PointerEvent<HTMLElement>) => { const g = gesture.current; if (!g) return; const dx=e.clientX-g.x,dy=e.clientY-g.y; m.move(w.windowId, g.resize ? {...g.bounds,width:g.bounds.width+dx,height:g.bounds.height+dy} : {...g.bounds,x:g.bounds.x+dx,y:g.bounds.y+dy}); };
  const end = () => { if (!gesture.current) return; gesture.current=null; m.remember(w.appId,w); };
  return <section role="dialog" aria-label={title} data-desktop-window={w.appId} hidden={w.minimized} className={`desktop-window ${w.focused?'is-focused':''}`} style={{left:w.x,top:w.y,width:w.width,height:w.height,zIndex:w.zIndex}} onPointerDownCapture={e=>{if(e.button===0&&!w.focused)m.focus(w.windowId);}}>
    <header className="desktop-window-titlebar glass-panel" onDoubleClick={()=>m.maximize(w.windowId)} onPointerDown={e=>start(e,false)} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
      <div className="desktop-traffic"><Button size="icon" variant="ghost" className="traffic-close" title={`Close / 关闭 ${title}`} aria-label={`Close ${title}`} onClick={()=>m.close(w.windowId)}><X/></Button><Button size="icon" variant="ghost" className="traffic-minimize" title={`Minimize / 最小化 ${title}`} aria-label={`Minimize ${title}`} onClick={()=>m.minimize(w.windowId)}><Minus/></Button><Button size="icon" variant="ghost" className="traffic-maximize" title={`Maximize / 还原 ${title}`} aria-label={`Maximize ${title}`} onClick={()=>m.maximize(w.windowId)}><Maximize2/></Button></div>
      <h2 className="pointer-events-none truncate text-xs font-semibold">{title}</h2><span className="w-16"/>
    </header>
    <div className="desktop-window-content">{children}</div>
    {!w.maximized && <div role="separator" aria-label={`Resize ${title}`} className="desktop-resizer" onPointerDown={e=>start(e,true)} onPointerMove={move} onPointerUp={end} onPointerCancel={end}><Grip className="size-3"/></div>}
  </section>;
}
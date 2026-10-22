import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Cloud, CloudRain, MapPin, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToolIcon } from '@/components/toolbox/icon';
import { useLanguage } from '@/i18n';
import { getDesktopWeather } from '@/lib/desktop/weather.functions';
import { formatClock, type DesktopPreferences } from '@/lib/desktop/preferences';
import assistantIcon from '@/assets/ai-assistant.png';

export function DesktopTopBar({ city, clock, onSettings, onAI }: { city: string; clock: Pick<DesktopPreferences,'clock'|'seconds'|'dateFormat'>; onSettings: () => void; onAI: () => void }) {
  const { language } = useLanguage(); const zh = language === 'zh-CN'; const [now, setNow] = useState<Date | null>(null);
  const weatherFn = useServerFn(getDesktopWeather);
  const weather = useQuery({ queryKey: ['desktop-weather', city], enabled: !!city.trim(), queryFn: () => weatherFn({ data: { city } }), staleTime: 900000, retry: false });
  useEffect(() => { setNow(new Date()); const timer = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(timer); }, []);
  const w = weather.data; const Icon = w?.available ? w.code <= 1 ? Sun : w.code < 50 ? Cloud : CloudRain : MapPin;
  return <header className="desktop-topbar glass-panel">
    <div className="flex min-w-0 items-center gap-2"><span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground"><ToolIcon name="Boxes" className="size-4" /></span><span className="truncate text-xs font-semibold sm:text-sm">ioneApps Toolbox</span></div>
    <div className="flex shrink-0 items-center gap-2 sm:gap-5"><Button variant="ghost" size="icon-sm" onClick={onAI} title={zh?'AI 快捷面板':'AI quick panel'} aria-label={zh?'AI 快捷面板':'AI quick panel'}><img src={assistantIcon} width={25} height={25} alt="" className="size-6 object-contain" /></Button><Button variant="ghost" size="sm" className="h-8 gap-1 px-1 text-[11px]" onClick={onSettings} title={zh ? '城市与天气设置' : 'City and weather'}><Icon className="size-4" /><span className="hidden sm:inline">{w?.available ? w.city : city || (zh ? '选择城市' : 'Set city')}</span>{w?.available ? <span>{Math.round(w.temperature)}°C</span> : <span className="hidden md:inline">{zh ? '天气不可用' : 'Weather unavailable'}</span>}</Button><time className="text-[11px] font-medium tabular-nums">{now?(()=>{const f=formatClock(now,clock,language);return <>{f.date&&<span className="hidden md:inline">{f.date} </span>}{f.time}</>;})():'—'}</time></div>
  </header>;
}
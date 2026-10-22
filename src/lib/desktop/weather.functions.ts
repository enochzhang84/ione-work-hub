import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
export const getDesktopWeather = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ city: z.string().max(120).default(''), latitude: z.number().min(-90).max(90).optional(), longitude: z.number().min(-180).max(180).optional() })).handler(async ({ data }) => {
  try {
    let latitude = data.latitude; let longitude = data.longitude; let city = data.city;
    if (latitude === undefined || longitude === undefined) {
      if (!city.trim()) return { available: false as const, reason: 'city' };
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
      if (!r.ok) return { available: false as const, reason: 'service' };
      const geo = await r.json() as { results?: { latitude: number; longitude: number; name: string }[] };
      const first = geo.results?.[0]; if (!first) return { available: false as const, reason: 'not-found' };
      latitude = first.latitude; longitude = first.longitude; city = first.name;
    }
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto`);
    if (!r.ok) return { available: false as const, reason: 'service' };
    const json = await r.json() as { current?: { temperature_2m: number; weather_code: number; time: string } };
    if (!json.current || !Number.isFinite(json.current.temperature_2m)) return { available: false as const, reason: 'service' };
    return { available: true as const, city: city || 'Current location', temperature: json.current.temperature_2m, code: json.current.weather_code, at: json.current.time };
  } catch { return { available: false as const, reason: 'service' }; }
});
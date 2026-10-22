import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { DNS_TYPES, dnsLookupInput, dnsLookupUrl, ipLookupInput, ipLookupUrl } from './network-policy';

export const lookupMyToolsIp = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(ipLookupInput).handler(async ({ data }) => {
  try {
    const response = await fetch(ipLookupUrl(data.ip), { redirect: 'error', signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('Provider unavailable');
    const row = z.object({ success: z.literal(true), ip: z.string(), type: z.string().optional(), country: z.string().optional(), region: z.string().optional(), city: z.string().optional(), latitude: z.number().optional(), longitude: z.number().optional(), timezone: z.object({ id: z.string().optional() }).optional(), connection: z.object({ isp: z.string().optional(), org: z.string().optional(), asn: z.number().optional() }).optional() }).parse(await response.json());
    return { ip: row.ip, type: row.type, country: row.country, region: row.region, city: row.city, latitude: row.latitude, longitude: row.longitude, timezone: row.timezone?.id, isp: row.connection?.isp, org: row.connection?.org, asn: row.connection?.asn };
  } catch { throw new Error('IP 查询服务暂不可用 / IP lookup service unavailable'); }
});

export const lookupMyToolsDns = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(dnsLookupInput).handler(async ({ data }) => {
  const results = await Promise.all(DNS_TYPES.map(async type => {
    try {
      const response = await fetch(dnsLookupUrl(data.domain, type), { headers: { accept: 'application/dns-json' }, redirect: 'error', signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error('Provider unavailable');
      const row = z.object({ Status: z.number().int(), Answer: z.array(z.object({ data: z.string().max(65536), TTL: z.number() })).max(200).optional() }).parse(await response.json());
      return { type, status: row.Status, answers: (row.Answer ?? []).map(a => ({ value: a.data, ttl: a.TTL })), unavailable: false };
    } catch { return { type, status: -1, answers: [], unavailable: true }; }
  }));
  if (results.every(row => row.unavailable)) throw new Error('DNS 查询服务暂不可用 / DNS lookup service unavailable');
  return { host: data.domain, results };
});
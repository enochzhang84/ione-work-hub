import { z } from 'zod';
/** Lookup destinations are fixed providers; inputs are never fetched as URLs. */
export const ipLookupInput = z.object({ ip: z.string().trim().ip().max(45) }).strict();
export const dnsLookupInput = z.object({ domain: z.string().trim().toLowerCase().max(253).regex(/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/, '请输入完整域名，不含协议、路径或端口 / Enter a domain only') }).strict();
export const DNS_TYPES = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS'] as const;
export const ipLookupUrl = (ip: string) => `https://ipwho.is/${encodeURIComponent(ipLookupInput.parse({ ip }).ip)}`;
export const dnsLookupUrl = (domain: string, type: typeof DNS_TYPES[number]) => {
  const name = dnsLookupInput.parse({ domain }).domain;
  return `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${z.enum(DNS_TYPES).parse(type)}`;
};
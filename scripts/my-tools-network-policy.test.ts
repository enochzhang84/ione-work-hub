import { expect, test } from 'bun:test';
import { dnsLookupInput, dnsLookupUrl, ipLookupInput, ipLookupUrl } from '../src/lib/my-tools/network-policy';
test('IP queries use a fixed provider, never user-selected URLs', () => {
  expect(ipLookupUrl('8.8.8.8')).toBe('https://ipwho.is/8.8.8.8');
  expect(ipLookupInput.safeParse({ ip: 'http://127.0.0.1' }).success).toBe(false);
});
test('DNS queries use only the source fixed DoH provider', () => {
  expect(dnsLookupUrl('Example.com', 'A')).toBe('https://cloudflare-dns.com/dns-query?name=example.com&type=A');
  for (const domain of ['https://example.com', 'localhost', '127.0.0.1', 'example.com:8080', 'example.com/path', 'example.com&name=private']) expect(dnsLookupInput.safeParse({ domain }).success).toBe(false);
});
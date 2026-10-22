import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

export async function authenticateAIRequest(request: Request, url: string | undefined, key: string | undefined) {
  if (!url || !key) throw new Response('登录服务配置不可用 / Sign-in service unavailable', { status: 503 });
  const header = request.headers.get('Authorization');
  if (!header?.startsWith('Bearer ')) throw new Response('请先登录 / Sign in first', { status: 401 });
  const token = header.slice(7);
  if (token.split('.').length !== 3) throw new Response('登录凭据无效 / Invalid sign-in', { status: 401 });
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: header }, fetch: (input, init) => { const headers = new Headers(init?.headers); headers.set('apikey', key); return fetch(input, { ...init, headers }); } },
  });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) throw new Response('登录已失效 / Sign-in expired', { status: 401 });
  return { client, userId: data.user.id };
}
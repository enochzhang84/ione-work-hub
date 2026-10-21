import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

export function isMyToolsAdmin(roles: string[]) {
  return roles.includes('admin') || roles.includes('super_admin');
}

export async function ensureAdmin(context: { supabase: SupabaseClient<Database>; userId: string }) {
  const { data, error } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId);
  if (error) throw new Error(error.message);
  if (!isMyToolsAdmin((data ?? []).map(row => row.role))) throw new Error('Forbidden: administrator access required');
}
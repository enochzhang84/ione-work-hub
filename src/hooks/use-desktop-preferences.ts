import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from './use-auth';
import { supabase } from '@/integrations/supabase/client';
import { DESKTOP_KIND, desktopPreferences, type DesktopPreferences } from '@/lib/desktop/preferences';
import { mergeDockFields, type DockPin } from '@/lib/desktop/dock-policy';

export function useDesktopPreferences() {
  const { data: session } = useSession(); const userId = session?.user.id; const qc = useQueryClient();
  const query = useQuery({ queryKey: ['desktop-preferences', userId], enabled: !!userId, queryFn: async () => {
    if (!userId) return null;
    const { data, error } = await supabase.from('user_data').select('id,fields').eq('user_id', userId).eq('kind', DESKTOP_KIND).order('created_at').limit(1).maybeSingle();
    if (error) throw error; return data;
  } });
  const save = useMutation({ scope: { id: 'desktop-preferences' }, mutationFn: async (patch: Partial<DesktopPreferences>) => {
    if (!userId) throw new Error('Not signed in');
    const { data: current, error: readError } = await supabase.from('user_data').select('id,fields').eq('user_id', userId).eq('kind', DESKTOP_KIND).order('created_at').limit(1).maybeSingle();
    if (readError) throw readError;
    const old = current?.fields && typeof current.fields === 'object' && !Array.isArray(current.fields) ? current.fields : {};
    const fields = { ...old, ...desktopPreferences({ ...desktopPreferences(old), ...patch }) };
    const { error } = current ? await supabase.from('user_data').update({ fields }).eq('id', current.id).eq('user_id', userId).eq('kind', DESKTOP_KIND) : await supabase.from('user_data').insert({ user_id: userId, kind: DESKTOP_KIND, title: 'Desktop preferences', fields });
    if (error) throw error;
  }, onMutate: patch => {
    // Optimistic: desktop updates instantly; the refetch reconciles afterwards.
    qc.setQueryData(['desktop-preferences', userId], (prev: { id: string; fields: unknown } | null | undefined) => { const f = prev?.fields && typeof prev.fields === 'object' ? prev.fields as Record<string, unknown> : {}; return { id: prev?.id ?? '', fields: { ...f, ...patch } }; });
  }, onSettled: () => qc.invalidateQueries({ queryKey: ['desktop-preferences'] }) });
  const saveDock = useMutation({ scope: { id: 'desktop-preferences' }, mutationFn: async (pins: DockPin[]) => {
    if (!userId) throw new Error('Not signed in');
    const { data: current, error: readError } = await supabase.from('user_data').select('id,fields').eq('user_id', userId).eq('kind', DESKTOP_KIND).order('created_at').limit(1).maybeSingle();
    if (readError) throw readError;
    const old = current?.fields && typeof current.fields === 'object' && !Array.isArray(current.fields) ? current.fields : {};
    const fields = mergeDockFields(old, pins);
    const { error } = current ? await supabase.from('user_data').update({ fields }).eq('id', current.id).eq('user_id', userId).eq('kind', DESKTOP_KIND) : await supabase.from('user_data').insert({ user_id: userId, kind: DESKTOP_KIND, title: 'Desktop preferences', fields });
    if (error) throw error;
  }, onSuccess: () => qc.invalidateQueries({ queryKey: ['desktop-preferences', userId] }) });
  return { ...query, preferences: desktopPreferences(query.data?.fields), save, saveDock };
}
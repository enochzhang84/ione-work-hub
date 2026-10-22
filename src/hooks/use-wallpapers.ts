import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from './use-auth';
import { supabase } from '@/integrations/supabase/client';
import { WALLPAPER_KIND, validateWallpaperFile } from '@/lib/desktop/preferences';

export type UserWallpaper = { id: string; title: string; path: string; url: string | null };
const BUCKET = 'wallpapers';

export function useUserWallpapers() {
  const { data: session } = useSession(); const userId = session?.user.id;
  return useQuery({
    queryKey: ['user-wallpapers', userId], enabled: !!userId, staleTime: 30 * 60 * 1000,
    queryFn: async (): Promise<UserWallpaper[]> => {
      if (!userId) return [];
      const { data, error } = await supabase.from('user_data').select('id,title,fields').eq('user_id', userId).eq('kind', WALLPAPER_KIND).order('created_at');
      if (error) throw error;
      const rows = (data ?? []).flatMap(r => { const f = r.fields as Record<string, unknown> | null; return typeof f?.['path'] === 'string' ? [{ id: r.id, title: r.title, path: f['path'] as string }] : []; });
      if (!rows.length) return [];
      const { data: signed } = await supabase.storage.from(BUCKET).createSignedUrls(rows.map(r => r.path), 60 * 60);
      return rows.map(r => ({ ...r, url: signed?.find(s => s.path === r.path)?.signedUrl ?? null }));
    },
  });
}

/** Upload through the Storage REST endpoint with XHR so real progress can be reported. */
function uploadWithProgress(path: string, file: File, token: string, onProgress: (n: number) => void) {
  const base = import.meta.env['VITE_SUPABASE_URL'] as string; const key = import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'] as string;
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${base}/storage/v1/object/${BUCKET}/${path}`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`); xhr.setRequestHeader('apikey', key);
    xhr.setRequestHeader('Content-Type', file.type); xhr.setRequestHeader('x-upsert', 'false');
    xhr.upload.onprogress = e => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error('Network error'));
    xhr.send(file);
  });
}

export function useWallpaperMutations() {
  const qc = useQueryClient(); const { data: session } = useSession();
  const refresh = () => qc.invalidateQueries({ queryKey: ['user-wallpapers'] });
  const upload = useMutation({
    mutationFn: async ({ file, onProgress }: { file: File; onProgress: (n: number) => void }) => {
      const userId = session?.user.id; const token = session?.access_token;
      if (!userId || !token) throw new Error('Not signed in');
      const bad = validateWallpaperFile(file); if (bad) throw new Error(bad);
      const id = crypto.randomUUID(); const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
      const path = `${userId}/${id}.${ext}`;
      await uploadWithProgress(path, file, token, onProgress);
      const { error } = await supabase.from('user_data').insert({ id, user_id: userId, kind: WALLPAPER_KIND, title: file.name.replace(/\.[^.]+$/, '').slice(0, 80) || 'Wallpaper', fields: { path, mime: file.type, size: file.size } });
      if (error) { await supabase.storage.from(BUCKET).remove([path]); throw error; }
      return id;
    }, onSuccess: refresh,
  });
  const rename = useMutation({
    mutationFn: async ({ id, title }: { id: string; title: string }) => {
      const userId = session?.user.id; if (!userId) throw new Error('Not signed in');
      const { error } = await supabase.from('user_data').update({ title: title.trim().slice(0, 80) }).eq('id', id).eq('user_id', userId).eq('kind', WALLPAPER_KIND);
      if (error) throw error;
    }, onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: async (w: UserWallpaper) => {
      const userId = session?.user.id; if (!userId) throw new Error('Not signed in');
      const { error: se } = await supabase.storage.from(BUCKET).remove([w.path]); if (se) throw se;
      const { error } = await supabase.from('user_data').delete().eq('id', w.id).eq('user_id', userId).eq('kind', WALLPAPER_KIND);
      if (error) throw error;
    }, onSuccess: refresh,
  });
  const avatar = useMutation({
    mutationFn: async (file: File) => {
      const userId = session?.user.id; if (!userId) throw new Error('Not signed in');
      const bad = validateWallpaperFile(file, 5 * 1024 * 1024); if (bad) throw new Error(bad);
      const path = `${userId}/${crypto.randomUUID()}.${file.type.split('/')[1] === 'jpeg' ? 'jpg' : file.type.split('/')[1]}`;
      const { error: ue } = await supabase.storage.from('avatars').upload(path, file, { contentType: file.type });
      if (ue) throw ue;
      const url = supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl;
      const { error } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', userId);
      if (error) throw error;
    }, onSuccess: () => qc.invalidateQueries({ queryKey: ['profile'] }),
  });
  return { upload, rename, remove, avatar };
}

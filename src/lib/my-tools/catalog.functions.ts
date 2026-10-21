import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { CMS_KINDS } from './cms-policy';
import { toPublicCatalog, type PublicCatalog } from './catalog-policy';

/**
 * Read-only catalog for the front-end My Tools window.
 * Records are owner-scoped admin CMS rows, so the signed-in caller is verified first and
 * only visible, non-hidden entries with display-safe fields are returned. No writes here.
 */
export const getMyToolsCatalog = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async (): Promise<PublicCatalog> => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: pages, error: pageError } = await supabaseAdmin
      .from('user_data').select('id,user_id,fields').eq('kind', CMS_KINDS.page).eq('fields->>slug', 'tools')
      .not('fields->>import_batch_id', 'is', null).order('created_at').limit(1);
    if (pageError) throw new Error(pageError.message);
    const page = pages?.[0];
    if (!page) return { pageTitle: null, categories: [], items: [] };
    const { data: rows, error } = await supabaseAdmin
      .from('user_data').select('id,kind,fields').eq('user_id', page.user_id)
      .in('kind', [CMS_KINDS.category, CMS_KINDS.item]).eq('fields->>page_id', page.id);
    if (error) throw new Error(error.message);
    return toPublicCatalog(page, rows ?? []);
  });

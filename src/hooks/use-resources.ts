import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "./use-auth";
import { useLanguage } from "@/i18n";

export type ResourceCategoryRow = {
  id: string;
  name_en: string;
  name_zh: string;
  icon: string | null;
  description_en: string | null;
  description_zh: string | null;
  sort_order: number;
  is_enabled: boolean;
};

export type ResourceRow = {
  id: string;
  name: string;
  url: string;
  category_id: string | null;
  description_en: string | null;
  description_zh: string | null;
  icon_url: string | null;
  tags: string[];
  is_featured: boolean;
  is_enabled: boolean;
  sort_order: number;
};

export type ResourceCategory = ResourceCategoryRow & {
  name: string;
  description: string | null;
};

export type Resource = ResourceRow & { description: string | null };

/** Catalog rows carry both locales; pick the pair matching the active language. */
export function useResourceCategories(includeDisabled = false) {
  const { language } = useLanguage();
  return useQuery({
    queryKey: ["resource-categories", includeDisabled, language],
    queryFn: async (): Promise<ResourceCategory[]> => {
      let query = supabase.from("resource_categories").select("*").order("sort_order");
      if (!includeDisabled) query = query.eq("is_enabled", true);
      const { data, error } = await query;
      if (error) throw error;
      const zh = language === "zh-CN";
      return ((data ?? []) as ResourceCategoryRow[]).map((row) => ({
        ...row,
        name: (zh ? row.name_zh : row.name_en) || row.name_en,
        description: zh ? row.description_zh : row.description_en,
      }));
    },
  });
}

export function useResources(includeDisabled = false) {
  const { language } = useLanguage();
  return useQuery({
    queryKey: ["resources", includeDisabled, language],
    queryFn: async (): Promise<Resource[]> => {
      let query = supabase
        .from("resources")
        .select("*")
        .order("sort_order")
        .order("name");
      if (!includeDisabled) query = query.eq("is_enabled", true);
      const { data, error } = await query;
      if (error) throw error;
      const zh = language === "zh-CN";
      return ((data ?? []) as ResourceRow[]).map((row) => ({
        ...row,
        tags: row.tags ?? [],
        description: zh ? row.description_zh : row.description_en,
      }));
    },
  });
}

export function useResourceFavorites() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  return useQuery({
    queryKey: ["resource-favorites", userId],
    enabled: !!userId,
    queryFn: async (): Promise<string[]> => {
      if (!userId) return [];
      const { data, error } = await supabase.from("resource_favorites").select("resource_id").eq("user_id", userId);
      if (error) throw error;
      return (data ?? []).map((row) => row.resource_id as string);
    },
  });
}

export function useToggleResourceFavorite() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  return useMutation({
    mutationFn: async ({ id, isFavorite }: { id: string; isFavorite: boolean }) => {
      const userId = session?.user?.id;
      if (!userId) throw new Error("Not signed in");
      if (isFavorite) {
        const { error } = await supabase
          .from("resource_favorites")
          .delete()
          .eq("user_id", userId)
          .eq("resource_id", id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("resource_favorites")
          .upsert({ resource_id: id, user_id: userId }, { onConflict: "user_id,resource_id", ignoreDuplicates: true });
        if (error) throw error;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["resource-favorites"] }),
  });
}

export type ResourceVisit = { resource_id: string; visited_at: string; visit_count: number };

export function useResourceHistory() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  return useQuery({
    queryKey: ["resource-history", userId],
    enabled: !!userId,
    queryFn: async (): Promise<ResourceVisit[]> => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from("resource_history")
        .select("resource_id,visited_at,visit_count")
        .eq("user_id", userId)
        .order("visited_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ResourceVisit[];
    },
  });
}

export function useTrackResourceVisit() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  return useMutation({
    scope: { id: "resource-visits" },
    mutationFn: async (resourceId: string) => {
      const userId = session?.user?.id;
      if (!userId) throw new Error("Not signed in");
      const { data: existing, error: readError } = await supabase
        .from("resource_history")
        .select("visit_count")
        .eq("user_id", userId)
        .eq("resource_id", resourceId)
        .maybeSingle();
      if (readError) throw readError;
      const { error } = await supabase.from("resource_history").upsert(
        {
          user_id: userId,
          resource_id: resourceId,
          visit_count: (existing?.visit_count ?? 0) + 1,
          visited_at: new Date().toISOString(),
        },
        { onConflict: "user_id,resource_id" },
      );
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["resource-history"] }),
  });
}

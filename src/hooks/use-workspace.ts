import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "./use-auth";
import { useLanguage } from "@/i18n";
import { LAUNCH_KIND } from "@/lib/workspace-policy";

export type ToolRow = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  category_id: string | null;
  route: string | null;
  is_pro: boolean;
  enabled: boolean;
  sort_order: number;
};

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  sort_order: number;
  enabled: boolean;
};

type Localizable = {
  name: string;
  description: string | null;
  name_en?: string | null;
  name_zh?: string | null;
  description_en?: string | null;
  description_zh?: string | null;
};

/** Catalog rows carry their own translations; pick the right pair per locale. */
function localize<T extends Localizable>(row: T, language: string): T {
  const zh = language === "zh-CN";
  return {
    ...row,
    name: (zh ? row.name_zh : row.name_en) || row.name,
    description: (zh ? row.description_zh : row.description_en) ?? row.description,
  };
}

export function useTools(includeDisabled = false) {
  const { language } = useLanguage();
  return useQuery({
    queryKey: ["tools", includeDisabled, language],
    queryFn: async (): Promise<ToolRow[]> => {
      let query = supabase.from("tools").select("*").order("sort_order");
      if (!includeDisabled) query = query.eq("enabled", true);
      const { data, error } = await query;
      if (error) throw error;
      return ((data ?? []) as (ToolRow & Localizable)[]).map((row) => localize(row, language));
    },
  });
}

export function useCategories(includeDisabled = false) {
  const { language } = useLanguage();
  return useQuery({
    queryKey: ["categories", includeDisabled, language],
    queryFn: async (): Promise<CategoryRow[]> => {
      let query = supabase.from("tool_categories").select("*").order("sort_order");
      if (!includeDisabled) query = query.eq("enabled", true);
      const { data, error } = await query;
      if (error) throw error;
      return ((data ?? []) as (CategoryRow & Localizable)[]).map((row) =>
        localize(row, language),
      );
    },
  });
}

export function useFavorites() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  return useQuery({
    queryKey: ["favorites", userId],
    enabled: !!userId,
    queryFn: async (): Promise<string[]> => {
      const { data, error } = await supabase.from("favorites").select("tool_slug");
      if (error) throw error;
      return (data ?? []).map((r) => r.tool_slug as string);
    },
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  return useMutation({
    mutationFn: async ({ slug, isFavorite }: { slug: string; isFavorite: boolean }) => {
      const userId = session?.user?.id;
      if (!userId) return;
      if (isFavorite) {
        const { error } = await supabase.from("favorites").delete().eq("tool_slug", slug);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("favorites")
          .insert({ tool_slug: slug, user_id: userId });
        if (error) throw error;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["favorites"] }),
  });
}

export type RecentRow = { tool_slug: string; used_at: string };

export function useRecents() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  return useQuery({
    queryKey: ["recents", userId],
    enabled: !!userId,
    queryFn: async (): Promise<RecentRow[]> => {
      const { data, error } = await supabase
        .from("recent_tools")
        .select("tool_slug,used_at")
        .order("used_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return (data ?? []) as RecentRow[];
    },
  });
}

export function useTrackUsage() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  return useMutation({
    mutationFn: async (slug: string) => {
      const userId = session?.user?.id;
      if (!userId) throw new Error("Not signed in");
      const { error: launchError } = await supabase.from("user_data").insert({ user_id: userId, kind: LAUNCH_KIND, title: slug, fields: { key: `tool:${slug}` } });
      if (launchError) throw launchError;
      const { error } = await supabase
        .from("recent_tools")
        .upsert(
          { user_id: userId, tool_slug: slug, used_at: new Date().toISOString() },
          { onConflict: "user_id,tool_slug" },
        );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recents"] });
      queryClient.invalidateQueries({ queryKey: ["software-launches"] });
    },
  });
}
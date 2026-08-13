import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "./use-auth";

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

export function useTools(includeDisabled = false) {
  return useQuery({
    queryKey: ["tools", includeDisabled],
    queryFn: async (): Promise<ToolRow[]> => {
      let query = supabase.from("tools").select("*").order("sort_order");
      if (!includeDisabled) query = query.eq("enabled", true);
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as ToolRow[];
    },
  });
}

export function useCategories(includeDisabled = false) {
  return useQuery({
    queryKey: ["categories", includeDisabled],
    queryFn: async (): Promise<CategoryRow[]> => {
      let query = supabase.from("tool_categories").select("*").order("sort_order");
      if (!includeDisabled) query = query.eq("enabled", true);
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as CategoryRow[];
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
      if (!userId) return;
      const { error } = await supabase
        .from("recent_tools")
        .upsert(
          { user_id: userId, tool_slug: slug, used_at: new Date().toISOString() },
          { onConflict: "user_id,tool_slug" },
        );
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["recents"] }),
  });
}
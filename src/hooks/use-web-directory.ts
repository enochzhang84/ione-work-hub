import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { useSession } from "./use-auth";
import { useResources, type Resource } from "./use-resources";
import { useLanguage } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";

export type UserResourceRow = {
  id: string;
  name: string;
  url: string;
  icon_url: string | null;
  category_id: string | null;
  group_id: string | null;
  description_en: string | null;
  description_zh: string | null;
  tags: string[] | null;
  sort_order: number;
  is_hidden: boolean;
};

export type ResourcePrefRow = {
  resource_id: string;
  sort_order: number | null;
  is_hidden: boolean;
};

/** One tile in the launchpad: either a public catalog entry or a personal one. */
export type DirectorySite = {
  key: string;
  id: string;
  source: "public" | "user";
  name: string;
  url: string;
  icon_url: string | null;
  category_id: string | null;
  description: string | null;
  tags: string[];
  is_featured: boolean;
  order: number;
};

export function useUserResources() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  return useQuery({
    queryKey: ["user-resources", userId],
    enabled: !!userId,
    queryFn: async (): Promise<UserResourceRow[]> => {
      const { data, error } = await supabase
        .from("user_resources")
        .select("id,name,url,icon_url,category_id,group_id,description_en,description_zh,tags,sort_order,is_hidden")
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as UserResourceRow[];
    },
  });
}

export function useResourcePrefs() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  return useQuery({
    queryKey: ["user-resource-prefs", userId],
    enabled: !!userId,
    queryFn: async (): Promise<ResourcePrefRow[]> => {
      const { data, error } = await supabase
        .from("user_resource_prefs")
        .select("resource_id,sort_order,is_hidden");
      if (error) throw error;
      return (data ?? []) as ResourcePrefRow[];
    },
  });
}

/** Public catalog minus hidden entries, plus the user's own sites, in personal order. */
export function useDirectorySites() {
  const { language } = useLanguage();
  const { data: resources = [], isLoading: l1 } = useResources();
  const { data: mine = [], isLoading: l2 } = useUserResources();
  const { data: prefs = [], isLoading: l3 } = useResourcePrefs();

  const sites = useMemo<DirectorySite[]>(() => {
    const zh = language === "zh-CN";
    const prefMap = new Map(prefs.map((p) => [p.resource_id, p]));
    const publicSites: DirectorySite[] = (resources as Resource[])
      .filter((r) => !prefMap.get(r.id)?.is_hidden)
      .map((r) => ({
        key: `public:${r.id}`,
        id: r.id,
        source: "public" as const,
        name: r.name,
        url: r.url,
        icon_url: r.icon_url,
        category_id: r.category_id,
        description: r.description,
        tags: r.tags ?? [],
        is_featured: r.is_featured,
        // Personal order wins; otherwise featured everyday sites lead the launchpad.
        order:
          prefMap.get(r.id)?.sort_order ??
          (r.is_featured ? r.sort_order : 100000 + r.sort_order),
      }));
    const userSites: DirectorySite[] = mine
      .filter((r) => !r.is_hidden)
      .map((r) => ({
        key: `user:${r.id}`,
        id: r.id,
        source: "user" as const,
        name: r.name,
        url: r.url,
        icon_url: r.icon_url,
        category_id: r.category_id,
        description: (zh ? r.description_zh : r.description_en) ?? null,
        tags: r.tags ?? [],
        is_featured: false,
        order: r.sort_order,
      }));
    return [...publicSites, ...userSites].sort((a, b) => a.order - b.order);
  }, [resources, mine, prefs, language]);

  return { sites, isLoading: l1 || l2 || l3 };
}

function invalidateDirectory(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: ["user-resources"] });
  qc.invalidateQueries({ queryKey: ["user-resource-prefs"] });
}

export type UserResourceInput = {
  name: string;
  url: string;
  icon_url?: string | null;
  category_id?: string | null;
  group_id?: string | null;
  description_en?: string | null;
  description_zh?: string | null;
  tags?: string[];
};

export function useSaveUserResource() {
  const qc = useQueryClient();
  const { data: session } = useSession();
  return useMutation({
    mutationFn: async ({ id, values }: { id?: string; values: UserResourceInput }) => {
      const userId = session?.user?.id;
      if (!userId) throw new Error("Not signed in");
      if (id) {
        const { error } = await supabase.from("user_resources").update(values).eq("id", id);
        if (error) throw error;
        return;
      }
      const { error } = await supabase
        .from("user_resources")
        .insert({ ...values, user_id: userId, sort_order: -Date.now() % 100000 });
      if (error) throw error;
    },
    onSuccess: () => invalidateDirectory(qc),
  });
}

/** Personal sites are deleted for real; public ones are only hidden for this user. */
export function useRemoveSite() {
  const qc = useQueryClient();
  const { data: session } = useSession();
  return useMutation({
    mutationFn: async (site: DirectorySite) => {
      const userId = session?.user?.id;
      if (!userId) throw new Error("Not signed in");
      if (site.source === "user") {
        const { error } = await supabase.from("user_resources").delete().eq("id", site.id);
        if (error) throw error;
        return;
      }
      const { error } = await supabase
        .from("user_resource_prefs")
        .upsert(
          { user_id: userId, resource_id: site.id, is_hidden: true },
          { onConflict: "user_id,resource_id" },
        );
      if (error) throw error;
    },
    onSuccess: () => invalidateDirectory(qc),
  });
}

/** Persists drag & drop order across both sources into one numeric space. */
export function useReorderSites() {
  const qc = useQueryClient();
  const { data: session } = useSession();
  return useMutation({
    mutationFn: async (ordered: DirectorySite[]) => {
      const userId = session?.user?.id;
      if (!userId) throw new Error("Not signed in");
      const publicRows = ordered
        .map((site, index) => ({ site, index }))
        .filter(({ site }) => site.source === "public")
        .map(({ site, index }) => ({
          user_id: userId,
          resource_id: site.id,
          sort_order: index,
          is_hidden: false,
        }));
      if (publicRows.length) {
        const { error } = await supabase
          .from("user_resource_prefs")
          .upsert(publicRows, { onConflict: "user_id,resource_id" });
        if (error) throw error;
      }
      const userRows = ordered
        .map((site, index) => ({ site, index }))
        .filter(({ site }) => site.source === "user");
      for (const { site, index } of userRows) {
        const { error } = await supabase
          .from("user_resources")
          .update({ sort_order: index })
          .eq("id", site.id);
        if (error) throw error;
      }
    },
    onSuccess: () => invalidateDirectory(qc),
  });
}

/* ---------------------------------- Quick Apps --------------------------------- */

export type QuickAppRow = {
  id: string;
  item_type: "system_page" | "tool" | "website" | "custom";
  item_id: string | null;
  name: string;
  name_zh: string | null;
  icon: string | null;
  url: string | null;
  sort_order: number;
};

export const DEFAULT_QUICK_APPS: Array<{
  item_id: string;
  name: string;
  name_zh: string;
  icon: string;
  url: string;
}> = [
  { item_id: "resources", name: "Web Directory", name_zh: "网站大全", icon: "Globe", url: "/app/resources" },
  { item_id: "tools", name: "All Tools", name_zh: "全部工具", icon: "LayoutGrid", url: "/app/tools" },
  { item_id: "favorites", name: "Favorites", name_zh: "收藏", icon: "Star", url: "/app/favorites" },
  { item_id: "data", name: "My Data", name_zh: "我的资料", icon: "Database", url: "/app/data" },
  { item_id: "templates", name: "Templates", name_zh: "模板中心", icon: "FileText", url: "/app/templates" },
  { item_id: "ai", name: "AI Assistant", name_zh: "AI 助手", icon: "Sparkles", url: "/app/ai" },
  { item_id: "recent", name: "Recent", name_zh: "最近使用", icon: "History", url: "/app/recent" },
  { item_id: "settings", name: "Settings", name_zh: "设置", icon: "Settings", url: "/app/settings" },
  { item_id: "account", name: "Account", name_zh: "账户", icon: "CircleUser", url: "/app/account" },
  { item_id: "my-tools", name: "My Tools", name_zh: "我的工具", icon: "Package", url: "/my-tools" },
  { item_id: "private-drive", name: "Private Drive", name_zh: "私人网盘", icon: "HardDrive", url: "/app/private-drive" },
  { item_id: "gmail", name: "Gmail", name_zh: "Gmail", icon: "Mail", url: "https://mail.google.com" },
];

export function useQuickApps() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  return useQuery({
    queryKey: ["quick-apps", userId],
    enabled: !!userId,
    queryFn: async (): Promise<QuickAppRow[]> => {
      const { data, error } = await supabase
        .from("user_quick_apps")
        .select("id,item_type,item_id,name,name_zh,icon,url,sort_order")
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as QuickAppRow[];
    },
  });
}

export function useSeedQuickApps() {
  const qc = useQueryClient();
  const { data: session } = useSession();
  return useMutation({
    mutationFn: async () => {
      const userId = session?.user?.id;
      if (!userId) throw new Error("Not signed in");
      const { data: existing, error: readError } = await supabase.from("user_quick_apps").select("url").eq("user_id", userId);
      if (readError) throw readError;
      const missing = DEFAULT_QUICK_APPS.filter(app => !existing?.some(row => row.url === app.url));
      if (!missing.length) return;
      const { error } = await supabase.from("user_quick_apps").insert(
        missing.map((app, index) => ({
          user_id: userId,
          item_type: "system_page" as const,
          item_id: app.item_id,
          name: app.name,
          name_zh: app.name_zh,
          icon: app.icon,
          url: app.url,
          sort_order: (existing?.length ?? 0) + index,
        })),
      );
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["quick-apps"] }),
  });
}

export type QuickAppInput = {
  item_type: QuickAppRow["item_type"];
  item_id?: string | null;
  name: string;
  name_zh?: string | null;
  icon?: string | null;
  url: string;
};

export function useAddQuickApp() {
  const qc = useQueryClient();
  const { data: session } = useSession();
  return useMutation({
    scope: { id: "quick-app-add" },
    mutationFn: async (input: QuickAppInput) => {
      const userId = session?.user?.id;
      if (!userId) throw new Error("Not signed in");
      const { data: existing, error: readError } = await supabase.from("user_quick_apps").select("id,item_type,item_id,url").eq("user_id", userId);
      if (readError) throw readError;
      if (existing?.some(app => app.item_type === input.item_type && app.item_id === (input.item_id ?? null) && app.url === input.url)) return;
      const { count } = await supabase
        .from("user_quick_apps")
        .select("id", { count: "exact", head: true });
      const { error } = await supabase
        .from("user_quick_apps")
        .insert({ ...input, user_id: userId, sort_order: count ?? 99 });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["quick-apps"] }),
  });
}

export function useRemoveQuickApp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("user_quick_apps").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["quick-apps"] }),
  });
}

export function useReorderQuickApps() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (ordered: QuickAppRow[]) => {
      for (const [index, app] of ordered.entries()) {
        const { error } = await supabase
          .from("user_quick_apps")
          .update({ sort_order: index })
          .eq("id", app.id);
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["quick-apps"] }),
  });
}

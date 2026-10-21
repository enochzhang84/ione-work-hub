import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "./use-auth";
import { supabase } from "@/integrations/supabase/client";
import { COMMON_KIND, LAUNCH_KIND, commonKeys } from "@/lib/workspace-policy";
import type { DirectorySite } from "./use-web-directory";

export function useCommonSoftware() {
  const { data: session } = useSession();
  const userId = session?.user.id;
  const query = useQuery({
    queryKey: ["common-software", userId], enabled: !!userId,
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase.from("user_data").select("id,fields").eq("user_id", userId).eq("kind", COMMON_KIND).order("created_at");
      if (error) throw error;
      return data ?? [];
    },
  });
  return { ...query, keys: commonKeys(query.data ?? []) };
}

async function preferenceId(userId: string, siteKey: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${COMMON_KIND}:${userId}:${siteKey}`));
  const hex = Array.from(new Uint8Array(digest)).map(n => n.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

export function useSetCommonSoftware() {
  const qc = useQueryClient();
  const { data: session } = useSession();
  return useMutation({
    scope: { id: "common-software" },
    mutationFn: async ({ site, added }: { site: DirectorySite; added: boolean }) => {
      const userId = session?.user.id;
      if (!userId) throw new Error("Not signed in");
      const id = await preferenceId(userId, site.key);
      const { error } = added
        ? await supabase.from("user_data").upsert({ id, user_id: userId, kind: COMMON_KIND, title: site.name, fields: { site_key: site.key } }, { onConflict: "id", ignoreDuplicates: true })
        : await supabase.from("user_data").delete().eq("user_id", userId).eq("kind", COMMON_KIND).contains("fields", { site_key: site.key });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["common-software"] }),
  });
}

export function useSoftwareLaunches() {
  const { data: session } = useSession();
  const userId = session?.user.id;
  return useQuery({
    queryKey: ["software-launches", userId], enabled: !!userId,
    queryFn: async () => {
      if (!userId) return [];
      const rows: { key: string; at: string }[] = [];
      // Read every event, not only the newest page, so frequency totals are real.
      for (let offset = 0; ; offset += 1000) {
        const { data, error } = await supabase.from("user_data").select("fields,created_at").eq("user_id", userId).eq("kind", LAUNCH_KIND).order("id").range(offset, offset + 999);
        if (error) throw error;
        for (const row of data ?? []) {
          const fields = row.fields;
          if (fields && typeof fields === "object" && !Array.isArray(fields) && typeof fields['key'] === "string") rows.push({ key: fields['key'], at: row.created_at });
        }
        if ((data?.length ?? 0) < 1000) break;
      }
      return rows;
    },
  });
}

export function useRecordSoftwareLaunch() {
  const qc = useQueryClient();
  const { data: session } = useSession();
  return useMutation({
    mutationFn: async (key: string) => {
      const userId = session?.user.id;
      if (!userId) throw new Error("Not signed in");
      const { error } = await supabase.from("user_data").insert({ user_id: userId, kind: LAUNCH_KIND, title: key, fields: { key } });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["software-launches"] }),
  });
}
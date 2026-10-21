import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { EmptyState } from "@/components/toolbox/empty-state";
import { PageHeader } from "@/components/toolbox/page-header";
import { ToolIcon } from "@/components/toolbox/icon";
import { Switch } from "@/components/ui/switch";
import { useT } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/tools")({
  head: () => ({
    meta: [
      { title: "Tools — Admin Console" },
      { name: "description", content: "Enable, disable and gate workspace tools." },
      { property: "og:title", content: "Tools — Admin Console" },
      { property: "og:description", content: "Enable, disable and gate workspace tools." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminTools,
});

type Row = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  enabled: boolean;
  is_pro: boolean;
};

function AdminTools() {
  const t = useT();
  const queryClient = useQueryClient();
  const { data: tools = [] } = useQuery({
    queryKey: ["admin-tools"],
    queryFn: async (): Promise<Row[]> => {
      const { data, error } = await supabase
        .from("tools")
        .select("id,name,slug,icon,description,enabled,is_pro")
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as Row[];
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Row> }) => {
      const { error } = await supabase.from("tools").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-tools"] });
      queryClient.invalidateQueries({ queryKey: ["tools"] });
      toast.success(t("admin.tools.updated"));
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div>
      <PageHeader title={t("admin.tools")} description={t("admin.tools.desc")} />
      <div className="mt-7">
        {tools.length ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            {tools.map((tool) => (
              <div
                key={tool.id}
                className="flex flex-wrap items-center gap-4 border-b border-border px-5 py-4 last:border-0"
              >
                <div className="flex size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <ToolIcon name={tool.icon ?? "Wrench"} className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{tool.name}</p>
                  <p className="truncate text-xs text-muted-foreground">/{tool.slug}</p>
                </div>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  {t("common.pro")}
                  <Switch
                    checked={tool.is_pro}
                    onCheckedChange={(value) =>
                      update.mutate({ id: tool.id, patch: { is_pro: value } })
                    }
                  />
                </label>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  {t("common.enabled")}
                  <Switch
                    checked={tool.enabled}
                    onCheckedChange={(value) =>
                      update.mutate({ id: tool.id, patch: { enabled: value } })
                    }
                  />
                </label>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="Wrench"
            title={t("admin.tools.empty.title")}
            description={t("admin.tools.empty.desc")}
          />
        )}
      </div>
    </div>
  );
}
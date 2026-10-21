import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/toolbox/empty-state";
import { PageHeader } from "@/components/toolbox/page-header";
import { ToolIcon } from "@/components/toolbox/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/categories")({
  head: () => ({
    meta: [
      { title: "Categories — Admin Console" },
      { name: "description", content: "Organise how tools are grouped." },
      { property: "og:title", content: "Categories — Admin Console" },
      { property: "og:description", content: "Organise how tools are grouped." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminCategories,
});

type Row = { id: string; name: string; slug: string; icon: string | null };

function AdminCategories() {
  const t = useT();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");

  const { data: categories = [] } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async (): Promise<Row[]> => {
      const { data, error } = await supabase
        .from("tool_categories")
        .select("id,name,slug,icon")
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as Row[];
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const { error } = await supabase
        .from("tool_categories")
        .insert({ name: name.trim(), slug, icon: "Folder" });
      if (error) throw error;
    },
    onSuccess: () => {
      setName("");
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success(t("admin.categories.added"));
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tool_categories").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="max-w-3xl">
      <PageHeader title={t("admin.categories")} description={t("admin.categories.desc")} />

      <div className="mt-7 flex gap-2">
        <Input
          value={name}
          placeholder={t("admin.categories.new")}
          onChange={(e) => setName(e.target.value)}
        />
        <Button onClick={() => create.mutate()} disabled={!name.trim() || create.isPending}>
          {t("common.add")}
        </Button>
      </div>

      <div className="mt-5">
        {categories.length ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex items-center gap-4 border-b border-border px-5 py-4 last:border-0"
              >
                <div className="flex size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <ToolIcon name={category.icon ?? "Folder"} className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{category.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{category.slug}</p>
                </div>
                <Button size="sm" variant="ghost" onClick={() => remove.mutate(category.id)}>
                  {t("common.delete")}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon="FolderTree" title={t("admin.categories.empty.title")} />
        )}
      </div>
    </div>
  );
}
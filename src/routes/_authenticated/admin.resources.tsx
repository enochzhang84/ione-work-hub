import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/toolbox/empty-state";
import { ToolIcon } from "@/components/toolbox/icon";
import { PageHeader } from "@/components/toolbox/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  useResourceCategories,
  useResources,
  type Resource,
  type ResourceCategory,
} from "@/hooks/use-resources";
import { useT } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/resources")({
  head: () => ({
    meta: [
      { title: "Web Directory — Admin Console" },
      { name: "description", content: "Manage the website catalog, categories and ordering." },
      { property: "og:title", content: "Web Directory — Admin Console" },
      { property: "og:description", content: "Manage the website catalog, categories and ordering." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminResources,
});

type SiteDraft = {
  id?: string;
  name: string;
  url: string;
  category_id: string;
  description_en: string;
  description_zh: string;
  icon_url: string;
  tags: string;
  is_featured: boolean;
};

type CategoryDraft = {
  id?: string;
  name_en: string;
  name_zh: string;
  icon: string;
  description_en: string;
  description_zh: string;
};

const emptySite = (categoryId = ""): SiteDraft => ({
  name: "",
  url: "",
  category_id: categoryId,
  description_en: "",
  description_zh: "",
  icon_url: "",
  tags: "",
  is_featured: false,
});

const emptyCategory = (): CategoryDraft => ({
  name_en: "",
  name_zh: "",
  icon: "Folder",
  description_en: "",
  description_zh: "",
});

function useReorder(table: "resources" | "resource_categories", invalidate: string[]) {
  const t = useT();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(
        ids.map((id, index) =>
          supabase
            .from(table)
            .update({ sort_order: index + 1 })
            .eq("id", id)
            .then(({ error }) => {
              if (error) throw error;
            }),
        ),
      );
    },
    onSuccess: () => {
      invalidate.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
      toast.success(t("admin.resources.reordered"));
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

function AdminResources() {
  const t = useT();
  const queryClient = useQueryClient();
  const [view, setView] = useState<"sites" | "categories">("sites");
  const [filter, setFilter] = useState("all");
  const [siteDraft, setSiteDraft] = useState<SiteDraft | null>(null);
  const [categoryDraft, setCategoryDraft] = useState<CategoryDraft | null>(null);

  const { data: categories = [] } = useResourceCategories(true);
  const { data: resources = [] } = useResources(true);

  const [siteOrder, setSiteOrder] = useState<Resource[]>([]);
  const [categoryOrder, setCategoryOrder] = useState<ResourceCategory[]>([]);
  const [dragging, setDragging] = useState<string | null>(null);

  const visibleSites = useMemo(
    () => (filter === "all" ? resources : resources.filter((r) => r.category_id === filter)),
    [resources, filter],
  );

  useEffect(() => setSiteOrder(visibleSites), [visibleSites]);
  useEffect(() => setCategoryOrder(categories), [categories]);

  const reorderSites = useReorder("resources", ["resources"]);
  const reorderCategories = useReorder("resource_categories", ["resource-categories"]);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["resources"] });
    queryClient.invalidateQueries({ queryKey: ["resource-categories"] });
  };

  const saveSite = useMutation({
    mutationFn: async (draft: SiteDraft) => {
      const payload = {
        name: draft.name.trim(),
        url: draft.url.trim(),
        category_id: draft.category_id || null,
        description_en: draft.description_en.trim() || null,
        description_zh: draft.description_zh.trim() || null,
        icon_url:
          draft.icon_url.trim() ||
          `https://www.google.com/s2/favicons?domain=${draft.url.trim()}&sz=128`,
        tags: draft.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        is_featured: draft.is_featured,
      };
      const { error } = draft.id
        ? await supabase.from("resources").update(payload).eq("id", draft.id)
        : await supabase.from("resources").insert(payload);
      if (error) throw error;
    },
    onSuccess: () => {
      setSiteDraft(null);
      refresh();
      toast.success(t("admin.resources.saved"));
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const saveCategory = useMutation({
    mutationFn: async (draft: CategoryDraft) => {
      const payload = {
        name_en: draft.name_en.trim(),
        name_zh: draft.name_zh.trim() || draft.name_en.trim(),
        icon: draft.icon.trim() || "Folder",
        description_en: draft.description_en.trim() || null,
        description_zh: draft.description_zh.trim() || null,
      };
      const { error } = draft.id
        ? await supabase.from("resource_categories").update(payload).eq("id", draft.id)
        : await supabase.from("resource_categories").insert(payload);
      if (error) throw error;
    },
    onSuccess: () => {
      setCategoryDraft(null);
      refresh();
      toast.success(t("admin.resources.saved"));
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const toggleEnabled = useMutation({
    mutationFn: async ({
      table,
      id,
      value,
    }: {
      table: "resources" | "resource_categories";
      id: string;
      value: boolean;
    }) => {
      const { error } = await supabase.from(table).update({ is_enabled: value }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: (error: Error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: async ({
      table,
      id,
    }: {
      table: "resources" | "resource_categories";
      id: string;
    }) => {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      refresh();
      toast.success(t("admin.resources.deleted"));
    },
    onError: (error: Error) => toast.error(error.message),
  });

  function move<T extends { id: string }>(list: T[], fromId: string, toId: string): T[] {
    const from = list.findIndex((item) => item.id === fromId);
    const to = list.findIndex((item) => item.id === toId);
    if (from < 0 || to < 0 || from === to) return list;
    const next = [...list];
    const [item] = next.splice(from, 1);
    if (item) next.splice(to, 0, item);
    return next;
  }

  const tabClass = (active: boolean) =>
    cn(
      "rounded-full border border-border px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
      active && "border-transparent bg-primary text-primary-foreground",
    );

  return (
    <div>
      <PageHeader
        title={t("admin.resources")}
        description={t("admin.resources.desc")}
        actions={
          <Button
            onClick={() =>
              view === "sites"
                ? setSiteDraft(emptySite(categories[0]?.id ?? ""))
                : setCategoryDraft(emptyCategory())
            }
          >
            <Plus className="size-4" />
            {view === "sites" ? t("admin.resources.newSite") : t("admin.resources.newCategory")}
          </Button>
        }
      />

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button type="button" className={tabClass(view === "sites")} onClick={() => setView("sites")}>
          {t("admin.resources.sites")}
        </button>
        <button
          type="button"
          className={tabClass(view === "categories")}
          onClick={() => setView("categories")}
        >
          {t("admin.resources.categories")}
        </button>
        {view === "sites" ? (
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label={t("admin.resources.filterCategory")}
            className="ml-auto rounded-xl border border-border bg-card px-3 py-2 text-sm"
          >
            <option value="all">{t("res.all")}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      <p className="mt-4 text-xs text-muted-foreground">{t("admin.resources.dragHint")}</p>

      {siteDraft ? (
        <div className="mt-5 rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              placeholder={t("admin.resources.name")}
              value={siteDraft.name}
              onChange={(e) => setSiteDraft({ ...siteDraft, name: e.target.value })}
            />
            <Input
              placeholder={t("admin.resources.url")}
              value={siteDraft.url}
              onChange={(e) => setSiteDraft({ ...siteDraft, url: e.target.value })}
            />
            <select
              value={siteDraft.category_id}
              aria-label={t("admin.resources.filterCategory")}
              onChange={(e) => setSiteDraft({ ...siteDraft, category_id: e.target.value })}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <Input
              placeholder={t("admin.resources.logo")}
              value={siteDraft.icon_url}
              onChange={(e) => setSiteDraft({ ...siteDraft, icon_url: e.target.value })}
            />
            <Input
              placeholder={t("admin.resources.descEn")}
              value={siteDraft.description_en}
              onChange={(e) => setSiteDraft({ ...siteDraft, description_en: e.target.value })}
            />
            <Input
              placeholder={t("admin.resources.descZh")}
              value={siteDraft.description_zh}
              onChange={(e) => setSiteDraft({ ...siteDraft, description_zh: e.target.value })}
            />
            <Input
              placeholder={t("admin.resources.tags")}
              value={siteDraft.tags}
              onChange={(e) => setSiteDraft({ ...siteDraft, tags: e.target.value })}
            />
            <label className="flex items-center gap-3 text-sm">
              <Switch
                checked={siteDraft.is_featured}
                onCheckedChange={(value) => setSiteDraft({ ...siteDraft, is_featured: value })}
              />
              {t("res.featured")}
            </label>
          </div>
          <div className="mt-4 flex gap-2">
            <Button
              onClick={() => saveSite.mutate(siteDraft)}
              disabled={!siteDraft.name.trim() || !siteDraft.url.trim() || saveSite.isPending}
            >
              {t("common.save")}
            </Button>
            <Button variant="ghost" onClick={() => setSiteDraft(null)}>
              {t("admin.resources.cancel")}
            </Button>
          </div>
        </div>
      ) : null}

      {categoryDraft ? (
        <div className="mt-5 rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              placeholder={t("admin.resources.nameEn")}
              value={categoryDraft.name_en}
              onChange={(e) => setCategoryDraft({ ...categoryDraft, name_en: e.target.value })}
            />
            <Input
              placeholder={t("admin.resources.nameZh")}
              value={categoryDraft.name_zh}
              onChange={(e) => setCategoryDraft({ ...categoryDraft, name_zh: e.target.value })}
            />
            <Input
              placeholder={t("admin.resources.icon")}
              value={categoryDraft.icon}
              onChange={(e) => setCategoryDraft({ ...categoryDraft, icon: e.target.value })}
            />
            <Input
              placeholder={t("admin.resources.descEn")}
              value={categoryDraft.description_en}
              onChange={(e) =>
                setCategoryDraft({ ...categoryDraft, description_en: e.target.value })
              }
            />
            <Input
              placeholder={t("admin.resources.descZh")}
              value={categoryDraft.description_zh}
              onChange={(e) =>
                setCategoryDraft({ ...categoryDraft, description_zh: e.target.value })
              }
            />
          </div>
          <div className="mt-4 flex gap-2">
            <Button
              onClick={() => saveCategory.mutate(categoryDraft)}
              disabled={!categoryDraft.name_en.trim() || saveCategory.isPending}
            >
              {t("common.save")}
            </Button>
            <Button variant="ghost" onClick={() => setCategoryDraft(null)}>
              {t("admin.resources.cancel")}
            </Button>
          </div>
        </div>
      ) : null}

      <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        {view === "sites" ? (
          siteOrder.length ? (
            siteOrder.map((site) => (
              <div
                key={site.id}
                draggable
                onDragStart={() => setDragging(site.id)}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragging && dragging !== site.id) {
                    setSiteOrder((list) => move(list, dragging, site.id));
                  }
                }}
                onDragEnd={() => {
                  setDragging(null);
                  reorderSites.mutate(siteOrder.map((item) => item.id));
                }}
                className={cn(
                  "flex items-center gap-3 border-b border-border px-4 py-3 last:border-0",
                  dragging === site.id && "bg-accent/60",
                )}
              >
                <GripVertical className="size-4 shrink-0 cursor-grab text-muted-foreground" />
                <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-accent">
                  {site.icon_url ? (
                    <img src={site.icon_url} alt="" loading="lazy" className="size-5" />
                  ) : (
                    <ToolIcon name="Globe" className="size-4" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {site.name}
                    {site.is_featured ? (
                      <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-primary">
                        {t("res.featured")}
                      </span>
                    ) : null}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{site.url}</p>
                </div>
                <span className="hidden max-w-[160px] truncate text-xs text-muted-foreground md:block">
                  {categories.find((c) => c.id === site.category_id)?.name ?? "—"}
                </span>
                <Switch
                  checked={site.is_enabled}
                  aria-label={t("common.enabled")}
                  onCheckedChange={(value) =>
                    toggleEnabled.mutate({ table: "resources", id: site.id, value })
                  }
                />
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={t("admin.resources.edit")}
                  onClick={() =>
                    setSiteDraft({
                      id: site.id,
                      name: site.name,
                      url: site.url,
                      category_id: site.category_id ?? "",
                      description_en: site.description_en ?? "",
                      description_zh: site.description_zh ?? "",
                      icon_url: site.icon_url ?? "",
                      tags: site.tags.join(", "),
                      is_featured: site.is_featured,
                    })
                  }
                >
                  <Pencil className="size-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={t("common.delete")}
                  onClick={() => remove.mutate({ table: "resources", id: site.id })}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))
          ) : (
            <EmptyState icon="Globe" title={t("admin.resources.empty")} />
          )
        ) : categoryOrder.length ? (
          categoryOrder.map((category) => (
            <div
              key={category.id}
              draggable
              onDragStart={() => setDragging(category.id)}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragging && dragging !== category.id) {
                  setCategoryOrder((list) => move(list, dragging, category.id));
                }
              }}
              onDragEnd={() => {
                setDragging(null);
                reorderCategories.mutate(categoryOrder.map((item) => item.id));
              }}
              className={cn(
                "flex items-center gap-3 border-b border-border px-4 py-3 last:border-0",
                dragging === category.id && "bg-accent/60",
              )}
            >
              <GripVertical className="size-4 shrink-0 cursor-grab text-muted-foreground" />
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent">
                <ToolIcon name={category.icon ?? "Folder"} className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  {category.name_en} · {category.name_zh}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {resources.filter((r) => r.category_id === category.id).length}
                </p>
              </div>
              <Switch
                checked={category.is_enabled}
                aria-label={t("common.enabled")}
                onCheckedChange={(value) =>
                  toggleEnabled.mutate({ table: "resource_categories", id: category.id, value })
                }
              />
              <Button
                size="icon"
                variant="ghost"
                aria-label={t("admin.resources.edit")}
                onClick={() =>
                  setCategoryDraft({
                    id: category.id,
                    name_en: category.name_en,
                    name_zh: category.name_zh,
                    icon: category.icon ?? "Folder",
                    description_en: category.description_en ?? "",
                    description_zh: category.description_zh ?? "",
                  })
                }
              >
                <Pencil className="size-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label={t("common.delete")}
                onClick={() => remove.mutate({ table: "resource_categories", id: category.id })}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))
        ) : (
          <EmptyState icon="FolderTree" title={t("admin.resources.empty")} />
        )}
      </div>
    </div>
  );
}

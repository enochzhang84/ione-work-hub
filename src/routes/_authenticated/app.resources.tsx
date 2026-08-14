import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/toolbox/empty-state";
import { ToolIcon } from "@/components/toolbox/icon";
import { PageHeader } from "@/components/toolbox/page-header";
import { ResourceCard } from "@/components/toolbox/resource-card";
import {
  useResourceCategories,
  useResourceFavorites,
  useResourceHistory,
  useResources,
  useToggleResourceFavorite,
  useTrackResourceVisit,
} from "@/hooks/use-resources";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/resources")({
  head: () => ({
    meta: [
      { title: "Web Directory — ioneApps Toolbox" },
      {
        name: "description",
        content:
          "A curated directory of the websites you use every day: browsers, AI, design, cloud, code and more.",
      },
      { property: "og:title", content: "Web Directory — ioneApps Toolbox" },
      {
        property: "og:description",
        content: "A curated directory of the websites you use every day, all in one workspace.",
      },
    ],
  }),
  component: WebDirectory,
});

const TABS = ["all", "featured", "favorites", "recent"] as const;
type Tab = (typeof TABS)[number] | { categoryId: string };

function WebDirectory() {
  const t = useT();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const { data: categories = [] } = useResourceCategories();
  const { data: resources = [] } = useResources();
  const { data: favorites = [] } = useResourceFavorites();
  const { data: history = [] } = useResourceHistory();
  const toggle = useToggleResourceFavorite();
  const track = useTrackResourceVisit();

  const categoryName = (id: string | null) =>
    categories.find((c) => c.id === id)?.name ?? undefined;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = resources;

    if (typeof tab === "object") list = list.filter((r) => r.category_id === tab.categoryId);
    else if (tab === "featured") list = list.filter((r) => r.is_featured);
    else if (tab === "favorites") list = list.filter((r) => favorites.includes(r.id));
    else if (tab === "recent") {
      const order = new Map(history.map((h, i) => [h.resource_id, i]));
      list = list
        .filter((r) => order.has(r.id))
        .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
    }

    if (!q) return list;
    return list.filter((r) => {
      const cat = categoryName(r.category_id) ?? "";
      return [r.name, r.url, r.description_en ?? "", r.description_zh ?? "", cat, r.tags.join(" ")]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [query, tab, resources, favorites, history, categories]);

  const tabClass = (active: boolean) =>
    cn(
      "flex shrink-0 items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
      active && "border-transparent bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
    );

  const isEmptyFavorites = tab === "favorites" && favorites.length === 0;

  return (
    <div>
      <PageHeader
        title={t("res.title")}
        description={t("res.desc")}
        actions={
          <span className="text-xs text-muted-foreground">
            {t("res.count", { count: resources.length })}
          </span>
        }
      />

      <div className="mt-7 max-w-3xl">
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4 shadow-soft transition-shadow focus-within:shadow-lift">
          <Search className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("res.search")}
            className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" className={tabClass(tab === "all")} onClick={() => setTab("all")}>
          <ToolIcon name="LayoutGrid" className="size-4" />
          {t("res.all")}
        </button>
        <button
          type="button"
          className={tabClass(tab === "featured")}
          onClick={() => setTab("featured")}
        >
          <ToolIcon name="Sparkles" className="size-4" />
          {t("res.featured")}
        </button>
        <button
          type="button"
          className={tabClass(tab === "favorites")}
          onClick={() => setTab("favorites")}
        >
          <ToolIcon name="Star" className="size-4" />
          {t("res.favorites")}
        </button>
        <button
          type="button"
          className={tabClass(tab === "recent")}
          onClick={() => setTab("recent")}
        >
          <ToolIcon name="History" className="size-4" />
          {t("res.recent")}
        </button>
        <div className="mx-1 my-auto h-6 w-px bg-border" />
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={tabClass(typeof tab === "object" && tab.categoryId === category.id)}
            onClick={() => setTab({ categoryId: category.id })}
          >
            <ToolIcon name={category.icon ?? "Folder"} className="size-4" />
            {category.name}
          </button>
        ))}
      </div>

      <div className="mt-7">
        {filtered.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 min-[2000px]:grid-cols-5">
            {filtered.map((resource) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                categoryName={categoryName(resource.category_id)}
                isFavorite={favorites.includes(resource.id)}
                onToggleFavorite={(id, isFavorite) => toggle.mutate({ id, isFavorite })}
                onVisit={(id) => track.mutate(id)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={isEmptyFavorites ? "Star" : "Globe"}
            title={isEmptyFavorites ? t("res.emptyFav.title") : t("res.empty.title")}
            description={isEmptyFavorites ? t("res.emptyFav.desc") : t("res.empty.desc")}
          />
        )}
      </div>
    </div>
  );
}

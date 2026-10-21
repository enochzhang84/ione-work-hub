import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/toolbox/page-header";
import { ToolCard } from "@/components/toolbox/tool-card";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import {
  useCategories,
  useFavorites,
  useToggleFavorite,
  useTools,
} from "@/hooks/use-workspace";

export const Route = createFileRoute("/_authenticated/app/tools/")({
  head: () => ({
    meta: [
      { title: "All Tools — ioneApps Toolbox" },
      { name: "description", content: "Browse every tool in your workspace by category." },
      { property: "og:title", content: "All Tools — ioneApps Toolbox" },
      { property: "og:description", content: "Browse every tool in your workspace by category." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { category?: string } =>
    typeof search["category"] === "string" ? { category: search["category"] } : {},
  component: AllTools,
});

function AllTools() {
  const { category } = Route.useSearch();
  const [query, setQuery] = useState("");
  const t = useT();
  const { data: tools = [] } = useTools();
  const { data: categories = [] } = useCategories();
  const { data: favorites = [] } = useFavorites();
  const toggle = useToggleFavorite();

  const activeCategory = categories.find((c) => c.slug === category);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((tool) => {
      if (activeCategory && tool.category_id !== activeCategory.id) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        (tool.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [tools, query, activeCategory]);

  return (
    <div>
      <PageHeader
        title={activeCategory ? activeCategory.name : t("tools.title")}
        description={activeCategory?.description ?? t("tools.desc")}
      />

      <div className="mt-6 max-w-md">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("tools.filter")}
        />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          to="/app/tools"
          search={{}}
          className={cn(
            "rounded-full border border-border px-3.5 py-1.5 text-xs font-medium transition-colors hover:bg-accent",
            !category && "bg-accent",
          )}
        >
          {t("tools.all")}
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            to="/app/tools"
            search={{ category: cat.slug }}
            className={cn(
              "rounded-full border border-border px-3.5 py-1.5 text-xs font-medium transition-colors hover:bg-accent",
              category === cat.slug && "bg-accent",
            )}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {filtered.map((tool) => (
          <ToolCard
            key={tool.id}
            tool={tool}
            isFavorite={favorites.includes(tool.slug)}
            onToggleFavorite={(slug, isFavorite) => toggle.mutate({ slug, isFavorite })}
          />
        ))}
      </div>
    </div>
  );
}
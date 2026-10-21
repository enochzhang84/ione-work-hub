import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { EmptyState } from "@/components/toolbox/empty-state";
import { PageHeader } from "@/components/toolbox/page-header";
import { ToolCard } from "@/components/toolbox/tool-card";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";
import { useFavorites, useToggleFavorite, useTools } from "@/hooks/use-workspace";

export const Route = createFileRoute("/_authenticated/app/favorites")({
  head: () => ({
    meta: [
      { title: "Favorites — ioneApps Toolbox" },
      { name: "description", content: "The tools you starred, always one click away." },
      { property: "og:title", content: "Favorites — ioneApps Toolbox" },
      { property: "og:description", content: "The tools you starred, always one click away." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const t = useT();
  const { data: tools = [] } = useTools();
  const { data: favorites = [] } = useFavorites();
  const toggle = useToggleFavorite();
  const navigate = useNavigate();
  const list = tools.filter((t) => favorites.includes(t.slug));

  return (
    <div>
      <PageHeader title={t("favorites.title")} description={t("favorites.desc")} />
      <div className="mt-7">
        {list.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {list.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isFavorite
                onToggleFavorite={(slug, isFavorite) => toggle.mutate({ slug, isFavorite })}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="Star"
            title={t("favorites.empty.title")}
            description={t("favorites.empty.desc")}
            action={
              <Button variant="secondary" onClick={() => navigate({ to: "/app/tools" })}>
                {t("favorites.browse")}
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}
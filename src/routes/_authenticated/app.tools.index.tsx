import { createFileRoute } from "@tanstack/react-router";
import { AllTools } from "@/components/apps/AllTools";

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
  component: AllToolsPage,
});

function AllToolsPage() { const { category } = Route.useSearch(); return <AllTools category={category} />; }

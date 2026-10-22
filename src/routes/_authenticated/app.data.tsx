import { createFileRoute } from "@tanstack/react-router";
import { MyDataPage } from "@/components/apps/MyData";

export const Route = createFileRoute("/_authenticated/app/data")({
  head: () => ({
    meta: [
      { title: "My Data — ioneApps Toolbox" },
      { name: "description", content: "Projects, devices, servers, domains and contacts saved in your workspace." },
      { property: "og:title", content: "My Data — ioneApps Toolbox" },
      { property: "og:description", content: "Projects, devices, servers, domains and contacts saved in your workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { kind?: string } =>
    typeof search["kind"] === "string" ? { kind: search["kind"] } : {},
  component: MyDataRoute,
});

function MyDataRoute() { const { kind } = Route.useSearch(); return <MyDataPage kind={kind} />; }

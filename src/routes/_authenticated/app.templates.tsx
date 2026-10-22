import { createFileRoute } from "@tanstack/react-router";
import { TemplatesPage } from "@/components/apps/Templates";

export const Route = createFileRoute("/_authenticated/app/templates")({
  head: () => ({
    meta: [
      { title: "Templates — ioneApps Toolbox" },
      { name: "description", content: "Reusable AI prompts, emails and business documents." },
      { property: "og:title", content: "Templates — ioneApps Toolbox" },
      { property: "og:description", content: "Reusable AI prompts, emails and business documents." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TemplatesPage,
});

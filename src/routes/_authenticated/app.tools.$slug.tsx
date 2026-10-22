import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceTool } from "@/components/apps/WorkspaceTool";

export const Route = createFileRoute("/_authenticated/app/tools/$slug")({
  head: ({ params }) => ({ meta: [
    { title: `${params.slug.replaceAll('-', ' ')} — ioneApps Toolbox` },
    { name: "description", content: `Use the ${params.slug.replaceAll('-', ' ')} tool in your ioneApps Toolbox workspace.` },
    { property: "og:title", content: `${params.slug.replaceAll('-', ' ')} — ioneApps Toolbox` },
    { property: "og:description", content: `Use the ${params.slug.replaceAll('-', ' ')} tool in your ioneApps Toolbox workspace.` },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ToolPage,
});

function ToolPage() { const { slug } = Route.useParams(); return <WorkspaceTool slug={slug} />; }

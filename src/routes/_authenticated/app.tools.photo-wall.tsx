import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/app/tools/photo-wall")({
  head: () => ({ meta: [{ title: "Photo Wall Studio — ioneApps Toolbox" }, { name: "description", content: "Create photo wall layouts in your ioneApps workspace." }, { property: "og:title", content: "Photo Wall Studio — ioneApps Toolbox" }, { property: "og:description", content: "Arrange your photos in the workspace photo wall studio." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => <Outlet />,
});

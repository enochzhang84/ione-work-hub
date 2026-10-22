import { createFileRoute } from "@tanstack/react-router";
import { DesktopShell } from "@/components/desktop/DesktopShell";

export const Route = createFileRoute("/_authenticated/app/")({
  validateSearch: (search: Record<string, unknown>): {dockWindow?:string;aiConversation?:string} => ({ ...(typeof search['dockWindow']==='string'?{dockWindow:search['dockWindow']}:{}), ...(typeof search['aiConversation']==='string'?{aiConversation:search['aiConversation']}:{}) }),
  head: () => ({ meta: [
    { title: "Desktop Workspace — ioneApps Toolbox" },
    { name: "description", content: "Your personal desktop workspace with websites, shared favorites, recent tools and application windows." },
    { property: "og:title", content: "Desktop Workspace — ioneApps Toolbox" },
    { property: "og:description", content: "Websites, shared favorites and recent tools in your personal desktop workspace." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: DesktopShell,
});

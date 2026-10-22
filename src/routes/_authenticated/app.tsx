import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { CommandBar } from "@/components/toolbox/command-bar";
import { Sidebar } from "@/components/toolbox/sidebar";
import { cn } from "@/lib/utils";
import { useTools, useTrackUsage } from "@/hooks/use-workspace";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/app")({
  component: AppLayout,
});

/** Home and the Web Directory are full-width launchpads: they bring their own chrome. */
function AppLayout() {
  const track = useTrackUsage();
  const { data: tools = [] } = useTools();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const fullWidth =
    pathname.startsWith("/app/resources") || pathname === "/app" || pathname === "/app/";

  return (
    <div className="flex min-h-screen bg-background" onClickCapture={(event) => {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest('.desktop-shell')) return;
      const anchor = event.target.closest("a");
      if (!anchor || event.defaultPrevented) return;
      const url = new URL(anchor.href, window.location.origin);
      if (url.origin !== window.location.origin) return;
      const match = url.pathname.match(/^\/app\/tools\/([^/]+)\/?$/);
      const slug = match?.[1];
      if (slug && tools.some(tool => tool.slug === decodeURIComponent(slug))) track.mutate(decodeURIComponent(slug), { onError: (error: Error) => toast.error(error.message) });
    }}>
      {fullWidth ? null : <Sidebar />}
      <div className="min-w-0 flex-1">
        <div className={cn(!fullWidth && "content-shell px-5 py-8 md:px-10 md:py-10")}>
          <Outlet />
        </div>
      </div>
      {fullWidth ? null : <CommandBar />}
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { ToolIcon } from "@/components/toolbox/icon";
import { GlobalSearch } from "@/components/toolbox/global-search";
import { LanguageSwitch } from "@/components/toolbox/language-switch";
import { AccountMenu } from "@/components/webdirectory/account-menu";
import { QuickApps } from "@/components/webdirectory/quick-apps";
import { SoftwareWorkspace } from "@/components/webdirectory/software-workspace";
import { SystemDock } from "@/components/webdirectory/system-dock";
import { useDirectorySites } from "@/hooks/use-web-directory";
import { useT } from "@/i18n";

export const Route = createFileRoute("/_authenticated/app/")({
  head: () => ({ meta: [
    { title: "Software Workspace — ioneApps Toolbox" },
    { name: "description", content: "Your personal software workspace: common software, shared favorites and recently opened tools." },
    { property: "og:title", content: "Software Workspace — ioneApps Toolbox" },
    { property: "og:description", content: "Common software, shared favorites and recently opened tools in one personal workspace." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Launchpad,
});

function Launchpad() {
  const t = useT();
  const { sites } = useDirectorySites();
  return <main className="min-h-screen w-full bg-background pb-24 [letter-spacing:0]">
    <div className="mx-auto w-full max-w-[1800px] px-5 md:px-10">
      <header className="flex flex-wrap items-center gap-3 border-b border-border/60 py-5">
        <Link to="/app" className="mr-auto flex min-w-0 items-center gap-2.5 max-sm:w-[calc(100%-3rem)]">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><ToolIcon name="Boxes" className="size-5" /></span>
          <span className="text-sm font-semibold">{t("brand.name")}</span>
        </Link>
        <QuickApps sites={sites} /><div className="ml-auto flex items-center gap-2"><LanguageSwitch /><AccountMenu /></div>
      </header>
      <div className="mx-auto mb-10 mt-7 w-full max-w-[860px]"><GlobalSearch /></div>
      <SoftwareWorkspace />
    </div>
    <SystemDock />
  </main>;
}

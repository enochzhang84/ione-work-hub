import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, HardDrive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";

export const Route = createFileRoute("/_authenticated/app/private-drive")({
  head: () => ({ meta: [
    { title: "Private Drive — ioneApps Toolbox" },
    { name: "description", content: "Your private drive workspace in ioneApps Toolbox." },
    { property: "og:title", content: "Private Drive — ioneApps Toolbox" },
    { property: "og:description", content: "Your private drive workspace in ioneApps Toolbox." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: PrivateDrive,
});
function PrivateDrive() {
  const t = useT();
  return <main><Button asChild variant="ghost" size="sm"><Link to="/app"><ArrowLeft />{t("nav.home")}</Link></Button><div className="mt-8 flex items-center gap-3"><HardDrive className="size-7 text-muted-foreground" /><h1 className="text-2xl font-semibold">{t("work.privateDrive")}</h1></div><p className="mt-5 text-sm text-muted-foreground">{t("work.privatePending")}</p></main>;
}
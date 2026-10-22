import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/desktop/AccountPage";

export const Route = createFileRoute("/_authenticated/app/account")({
  head: () => ({
    meta: [
      { title: "Account — ioneApps Toolbox" },
      { name: "description", content: "Your ioneApps Toolbox account, role and plan." },
      { property: "og:title", content: "Account — ioneApps Toolbox" },
      { property: "og:description", content: "Your ioneApps Toolbox account, role and plan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AccountPage,
});


import { createFileRoute } from "@tanstack/react-router";
import { WebDirectory } from "@/components/webdirectory/WebDirectory";

export const Route = createFileRoute("/_authenticated/app/resources")({
  head: () => ({
    meta: [
      { title: "Web Directory — ioneApps Toolbox" },
      {
        name: "description",
        content:
          "Your personal web launchpad: search, open and organise every website you use, all in one workspace.",
      },
      { property: "og:title", content: "Web Directory — ioneApps Toolbox" },
      {
        property: "og:description",
        content: "Your personal web launchpad — search, open and organise your favorite websites.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WebDirectory,
});


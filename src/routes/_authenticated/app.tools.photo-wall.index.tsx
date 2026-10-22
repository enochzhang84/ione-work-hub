import { createFileRoute } from "@tanstack/react-router";
import { PhotoWallHome } from "@/components/apps/PhotoWallHome";

export const Route = createFileRoute("/_authenticated/app/tools/photo-wall/")({
  head: () => ({
    meta: [
      { title: "Photo Wall Studio — ioneApps Toolbox" },
      {
        name: "description",
        content:
          "Build photo walls and export MP4 videos: templates, text, music, animations, layouts and timeline.",
      },
      { property: "og:title", content: "Photo Wall Studio — ioneApps Toolbox" },
      {
        property: "og:description",
        content: "Create event photo walls and MP4 videos right in your browser.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PhotoWallHome,
});

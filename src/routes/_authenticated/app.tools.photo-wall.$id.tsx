import { createFileRoute } from "@tanstack/react-router";
import { PhotoWallEditor } from "@/components/apps/PhotoWallEditor";

export const Route = createFileRoute("/_authenticated/app/tools/photo-wall/$id")({
  head: () => ({
    meta: [
      { title: "编辑照片墙 — Photo Wall Studio | ioneApps Toolbox" },
      { name: "description", content: "Photo Wall Studio 编辑器：图片、模板、文字、音乐、动画、布局与时间轴，一站式制作照片墙与 MP4 视频。" },
      { property: "og:title", content: "编辑照片墙 — Photo Wall Studio" },
      { property: "og:description", content: "在浏览器里编辑照片墙项目并导出视频。" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: EditorPage,
});

function EditorPage() { const { id } = Route.useParams(); return <PhotoWallEditor id={id} />; }

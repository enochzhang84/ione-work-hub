import * as React from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus, Clock, Trash2, Film } from "lucide-react";
import { PageHeader } from "@/components/toolbox/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/photowall/ConfirmDialog";
import { deleteProject, listProjects, saveProject } from "@/lib/photowall/store";
import { newProject, type PWProject, type AspectKey } from "@/lib/photowall/types";
import { TEMPLATES } from "@/lib/photowall/presets";
import { buildTimeline, fmtTime } from "@/lib/photowall/render";
import { useLanguage } from "@/i18n";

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

function PhotoWallHome() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const zh = language === "zh-CN";
  const [projects, setProjects] = React.useState<PWProject[]>([]);
  const [confirmId, setConfirmId] = React.useState<string | null>(null);

  const reload = React.useCallback(() => {
    listProjects().then(setProjects).catch(() => setProjects([]));
  }, []);
  React.useEffect(() => {
    reload();
  }, [reload]);

  async function create(aspect: AspectKey = "16:9", templateKey?: string) {
    const p = newProject(zh ? "未命名照片墙" : "Untitled photo wall", aspect);
    const tpl = TEMPLATES.find((t) => t.key === templateKey);
    if (tpl) {
      p.name = tpl.name;
      p.settings = {
        ...p.settings,
        ...tpl.patch,
        openingText: tpl.opening,
        openingSub: tpl.openingSub,
        endingText: tpl.ending,
      };
    }
    await saveProject(p);
    navigate({ to: "/app/tools/photo-wall/$id", params: { id: p.id } });
  }

  return (
    <div>
      <PageHeader
        title={zh ? "照片墙工作室" : "Photo Wall Studio"}
        description={
          zh
            ? "批量图片、模板、文字与经文、背景音乐、动画布局、时间轴与 MP4 导出。"
            : "Batch photos, templates, text, music, animated layouts, timeline and MP4 export."
        }
        actions={
          <Button className="gap-2" onClick={() => void create("16:9")}>
            <Plus className="size-4" /> {zh ? "新建项目" : "New project"}
          </Button>
        }
      />

      <section className="mt-8">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Clock className="size-4 text-primary" /> {zh ? "最近项目" : "Recent projects"}
        </h2>
        {projects.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
            {zh
              ? "还没有项目，点击「新建项目」或从下方模板中心开始。"
              : "No projects yet — create one or start from a template below."}
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((p) => {
              const tl = buildTimeline(p);
              return (
                <div
                  key={p.id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <button
                    type="button"
                    className="block min-w-0 text-left"
                    onClick={() =>
                      navigate({ to: "/app/tools/photo-wall/$id", params: { id: p.id } })
                    }
                  >
                    <div className="truncate text-sm font-semibold">{p.name}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {p.photos.length} {zh ? "张图片" : "photos"} · {p.aspect} ·{" "}
                      {fmtTime(tl.total)}
                    </div>
                  </button>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-[11px] text-muted-foreground">
                      {new Date(p.updatedAt).toLocaleString()}
                    </span>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="h-7 gap-1 px-2 text-xs"
                        onClick={() =>
                          navigate({ to: "/app/tools/photo-wall/$id", params: { id: p.id } })
                        }
                      >
                        <Film className="size-3" /> {zh ? "打开" : "Open"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                        onClick={() => setConfirmId(p.id)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-sm font-semibold">{zh ? "模板中心" : "Templates"}</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {zh
            ? "点击模板，自动创建项目并套用布局、动画、节奏与开场结束页。"
            : "Pick a template to create a project with layout, animation, pacing and intro/outro applied."}
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {TEMPLATES.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => void create("16:9", t.key)}
              className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5 text-left shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className="text-2xl">{t.emoji}</span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{t.name}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{t.desc}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={!!confirmId}
        onOpenChange={(o) => !o && setConfirmId(null)}
        title={zh ? "删除项目" : "Delete project"}
        description={
          zh
            ? "删除后无法恢复，项目内的图片与音乐也会一并清除。"
            : "This cannot be undone. Photos and music in this project are removed too."
        }
        destructive
        onConfirm={async () => {
          if (confirmId) await deleteProject(confirmId);
          setConfirmId(null);
          reload();
        }}
      />
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { useAppLauncher } from "@/hooks/use-app-launcher";
import * as React from "react";
import { useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { StudioEditor } from "@/components/photowall/StudioEditor";
import { getProject } from "@/lib/photowall/store";
import type { PWProject } from "@/lib/photowall/types";



export function PhotoWallEditor({ id, embedded = false }: { id: string; embedded?: boolean }) {
  const navigate = useNavigate();
  const launcher = useAppLauncher();
  const back = () => { if (!launcher?.launchRoute("/app/tools/photo-wall")) void navigate({ to: "/app/tools/photo-wall" }); };
  const [project, setProject] = React.useState<PWProject | null>(null);
  const [missing, setMissing] = React.useState(false);

  React.useEffect(() => {
    let ok = true;
    setProject(null);setMissing(false);
    getProject(id).then((p) => {
      if (!ok) return;
      if (p) setProject(p);
      else setMissing(true);
    });
    return () => { ok = false; };
  }, [id]);

  if (missing) {
    return (
      <div className={embedded ? "grid h-full place-items-center bg-background text-muted-foreground" : "fixed inset-0 z-50 grid place-items-center bg-background text-muted-foreground"}>
        <div className="text-center">
          <p className="text-sm">项目不存在或已被删除。</p>
          <Button variant="ghost" className="mt-3 text-sm text-primary underline" onClick={back}>
            返回照片墙工作室
          </Button>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className={embedded ? "grid h-full place-items-center bg-background" : "fixed inset-0 z-50 grid place-items-center bg-background"}>
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className={embedded ? "h-full min-h-0" : "fixed inset-0 z-50"}>
      <StudioEditor key={project.id} initial={project} embedded={embedded} />
    </div>
  );
}

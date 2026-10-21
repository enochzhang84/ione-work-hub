import { Link } from "@tanstack/react-router";
import { Grip, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { SiteIcon } from "./site-icon";
import { ToolIcon } from "@/components/toolbox/icon";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useIsAdmin } from "@/hooks/use-auth";
import { useTools } from "@/hooks/use-workspace";
import {
  DEFAULT_QUICK_APPS,
  useAddQuickApp,
  useQuickApps,
  useRemoveQuickApp,
  useReorderQuickApps,
  useSeedQuickApps,
  type DirectorySite,
  type QuickAppRow,
} from "@/hooks/use-web-directory";
import { useLanguage, useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { MyToolsDialog } from "@/components/my-tools/MyToolsDialog";

type PickerTab = "system_page" | "tool" | "website";

export function QuickApps({ sites }: { sites: DirectorySite[] }) {
  const t = useT();
  const { language } = useLanguage();
  const zh = language === "zh-CN";
  const { data: apps, isFetched } = useQuickApps();
  const { data: isAdmin } = useIsAdmin();
  const { data: tools = [] } = useTools();
  const seed = useSeedQuickApps();
  const add = useAddQuickApp();
  const remove = useRemoveQuickApp();
  const reorder = useReorderQuickApps();
  const [editing, setEditing] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [myToolsOpen, setMyToolsOpen] = useState(false);
  const [picker, setPicker] = useState<PickerTab | null>(null);
  const [order, setOrder] = useState<QuickAppRow[]>([]);
  const dragIndex = useRef<number | null>(null);
  const seeded = useRef(false);

  // First visit: materialise the default launcher so ordering can be persisted.
  useEffect(() => {
    if (!isFetched || seeded.current) return;
    if ((apps ?? []).length === 0) {
      seeded.current = true;
      seed.mutate();
    }
  }, [isFetched, apps, seed]);

  useEffect(() => setOrder(apps ?? []), [apps]);

  const label = (app: QuickAppRow) => (zh ? app.name_zh || app.name : app.name);

  const onDrop = (index: number) => {
    const from = dragIndex.current;
    dragIndex.current = null;
    if (from === null || from === index) return;
    const next = [...order];
    const [moved] = next.splice(from, 1);
    if (!moved) return;
    next.splice(index, 0, moved);
    setOrder(next);
    reorder.mutate(next, { onSuccess: () => toast.success(t("wd.orderSaved")) });
  };

  const addItem = (values: Parameters<typeof add.mutate>[0]) => {
    add.mutate(values, {
      onSuccess: () => {
        toast.success(t("wd.saved"));
        setPicker(null);
      },
      onError: (error: Error) => toast.error(error.message),
    });
  };

  const items = [...order, ...(isAdmin ? [] : [])];

  return (
    <>
    <MyToolsDialog open={myToolsOpen} onOpenChange={setMyToolsOpen} />
    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={t("wd.quickApps")}
          className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-soft transition-shadow hover:text-foreground hover:shadow-lift"
        >
          <Grip className="size-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[352px] rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">{t("wd.quickApps")}</p>
          <div className="flex items-center gap-3">
            {editing ? (
              <button
                type="button"
                onClick={() => {
                  seeded.current = true;
                  seed.mutate(undefined, { onSuccess: () => toast.success(t("wd.saved")) });
                }}
                className="text-[11px] font-medium text-muted-foreground hover:text-foreground"
              >
                {t("wd.reset")}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setEditing((v) => !v);
                setPicker(null);
              }}
              className="text-[11px] font-medium text-primary"
            >
              {editing ? t("wd.done") : t("wd.edit")}
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-1">
          {items.map((app, index) => (
            <div
              key={app.id}
              draggable={editing}
              onDragStart={() => (dragIndex.current = index)}
              onDragOver={(e) => editing && e.preventDefault()}
              onDrop={() => onDrop(index)}
              className={cn("relative", editing && "cursor-grab active:cursor-grabbing")}
            >
              {editing ? (
                <button
                  type="button"
                  aria-label={t("wd.remove")}
                  onClick={() => remove.mutate(app.id)}
                  className="absolute right-1 top-1 z-10 rounded-full bg-card p-0.5 text-muted-foreground shadow-soft"
                >
                  <X className="size-3" />
                </button>
              ) : null}
              <QuickAppButton app={app} label={label(app)} disabled={editing} />
            </div>
          ))}
          <Button type="button" variant="ghost" className="h-auto p-0" disabled={editing} onClick={() => { setPopoverOpen(false); setMyToolsOpen(true); }}>
            <span className="flex flex-col items-center gap-1.5 rounded-xl px-2 py-3">
              <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-foreground">
                <ToolIcon name="Package" className="size-4" />
              </span>
              <span className="text-center text-[11px] leading-tight">{t("admin.myTools")}</span>
            </span>
          </Button>
          {isAdmin ? (
            <QuickAppButton
              app={{
                id: "admin",
                item_type: "system_page",
                item_id: "admin",
                name: "Admin",
                name_zh: "后台",
                icon: "ShieldCheck",
                url: "/admin",
                sort_order: 999,
              }}
              label={zh ? "后台" : "Admin"}
              disabled={editing}
            />
          ) : null}
        </div>

        <div className="mt-3 border-t border-border pt-3">
          {picker ? (
            <div>
              <div className="flex items-center gap-1">
                {(["system_page", "tool", "website"] as PickerTab[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setPicker(tab)}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-medium text-muted-foreground",
                      picker === tab && "bg-accent text-foreground",
                    )}
                  >
                    {tab === "system_page"
                      ? t("wd.system")
                      : tab === "tool"
                        ? t("wd.tool")
                        : t("wd.website")}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPicker(null)}
                  className="ml-auto text-[11px] text-muted-foreground hover:text-foreground"
                >
                  {t("wd.cancel")}
                </button>
              </div>
              <div className="mt-2 max-h-56 space-y-0.5 overflow-y-auto">
                {picker === "system_page"
                  ? DEFAULT_QUICK_APPS.map((page) => (
                      <PickerRow
                        key={page.item_id}
                        icon={<ToolIcon name={page.icon} className="size-4" />}
                        label={zh ? page.name_zh : page.name}
                        onSelect={() =>
                          addItem({
                            item_type: "system_page",
                            item_id: page.item_id,
                            name: page.name,
                            name_zh: page.name_zh,
                            icon: page.icon,
                            url: page.url,
                          })
                        }
                      />
                    ))
                  : null}
                {picker === "tool"
                  ? tools.map((tool) => (
                      <PickerRow
                        key={tool.id}
                        icon={<ToolIcon name={tool.icon} className="size-4" />}
                        label={tool.name}
                        onSelect={() =>
                          addItem({
                            item_type: "tool",
                            item_id: tool.slug,
                            name: tool.name,
                            name_zh: tool.name,
                            icon: tool.icon,
                            url: tool.route ?? `/app/tools/${tool.slug}`,
                          })
                        }
                      />
                    ))
                  : null}
                {picker === "website"
                  ? sites.slice(0, 200).map((site) => (
                      <PickerRow
                        key={site.key}
                        icon={
                          <SiteIcon
                            name={site.name}
                            url={site.url}
                            iconUrl={site.icon_url}
                            className="size-5 rounded-md border-0 shadow-none"
                          />
                        }
                        label={site.name}
                        onSelect={() =>
                          addItem({
                            item_type: "website",
                            item_id: site.id,
                            name: site.name,
                            name_zh: site.name,
                            icon: site.icon_url,
                            url: site.url,
                          })
                        }
                      />
                    ))
                  : null}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setPicker("system_page")}
              className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Plus className="size-3.5" />
              {t("wd.addQuickApp")}
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
    </>
  );
}

function PickerRow({
  icon,
  label,
  onSelect,
}: {
  icon: React.ReactNode;
  label: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-accent"
    >
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );
}

function QuickAppButton({
  app,
  label,
  disabled,
}: {
  app: QuickAppRow;
  label: string;
  disabled: boolean;
}) {
  const url = app.url ?? "/app";
  const inner = (
    <span className="flex flex-col items-center gap-1.5 rounded-xl px-2 py-3 transition-colors hover:bg-accent">
      {app.item_type === "website" ? (
        <SiteIcon name={label} url={url} iconUrl={app.icon} className="size-9" />
      ) : (
        <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-foreground">
          <ToolIcon name={app.icon} className="size-4" />
        </span>
      )}
      <span className="line-clamp-2 text-center text-[11px] leading-tight">{label}</span>
    </span>
  );

  if (disabled) return <div className="pointer-events-none opacity-70">{inner}</div>;

  if (app.item_type === "website" || /^https?:/i.test(url)) {
    return (
      <a href={url} target="_blank" rel="noreferrer noopener" className="block">
        {inner}
      </a>
    );
  }
  return (
    <Link to={url} className="block">
      {inner}
    </Link>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/toolbox/empty-state";
import { PageHeader } from "@/components/toolbox/page-header";
import { ToolIcon } from "@/components/toolbox/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSession } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const KINDS = [
  { kind: "projects", label: "Projects", icon: "FolderKanban" },
  { kind: "devices", label: "Devices", icon: "Laptop" },
  { kind: "servers", label: "Servers", icon: "Server" },
  { kind: "domains", label: "Domains", icon: "Globe" },
  { kind: "contacts", label: "Contacts", icon: "Users" },
  { kind: "notes", label: "Notes", icon: "NotebookPen" },
] as const;

export const Route = createFileRoute("/_authenticated/app/data")({
  head: () => ({
    meta: [
      { title: "My Data — ioneApps Toolbox" },
      { name: "description", content: "Projects, devices, servers, domains and contacts saved in your workspace." },
      { property: "og:title", content: "My Data — ioneApps Toolbox" },
      { property: "og:description", content: "Projects, devices, servers, domains and contacts saved in your workspace." },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { kind?: string } =>
    typeof search["kind"] === "string" ? { kind: search["kind"] } : {},
  component: MyDataPage,
});

type Item = {
  id: string;
  kind: string;
  title: string;
  subtitle: string | null;
  notes: string | null;
  updated_at: string;
};

function MyDataPage() {
  const { kind = "projects" } = Route.useSearch();
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", subtitle: "", notes: "" });

  const { data: items = [] } = useQuery({
    queryKey: ["user-data", kind],
    queryFn: async (): Promise<Item[]> => {
      const { data, error } = await supabase
        .from("user_data")
        .select("id,kind,title,subtitle,notes,updated_at")
        .eq("kind", kind)
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Item[];
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      const userId = session?.user?.id;
      if (!userId) throw new Error("Not signed in");
      const { error } = await supabase.from("user_data").insert({
        user_id: userId,
        kind,
        title: form.title,
        subtitle: form.subtitle || null,
        notes: form.notes || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setOpen(false);
      setForm({ title: "", subtitle: "", notes: "" });
      queryClient.invalidateQueries({ queryKey: ["user-data", kind] });
      toast.success("Item saved");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("user_data").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      setSelectedId(null);
      queryClient.invalidateQueries({ queryKey: ["user-data", kind] });
    },
  });

  const active = items.find((i) => i.id === selectedId) ?? items[0] ?? null;
  const label = KINDS.find((k) => k.kind === kind)?.label ?? "My Data";

  return (
    <div>
      <PageHeader
        title="My Data"
        description="Your projects, devices, servers, domains, contacts and notes."
        actions={<Button onClick={() => setOpen(true)}>New {label.replace(/s$/, "")}</Button>}
      />

      <div className="mt-6 flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <Link
            key={k.kind}
            to="/app/data"
            search={{ kind: k.kind }}
            className={cn(
              "flex items-center gap-2 rounded-full border border-border px-3.5 py-1.5 text-xs font-medium transition-colors hover:bg-accent",
              kind === k.kind && "bg-accent",
            )}
          >
            <ToolIcon name={k.icon} className="size-3.5" />
            {k.label}
          </Link>
        ))}
      </div>

      <div className="mt-7">
        {items.length ? (
          <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={cn(
                    "block w-full border-b border-border px-5 py-4 text-left transition-colors last:border-0 hover:bg-accent",
                    active?.id === item.id && "bg-accent",
                  )}
                >
                  <p className="truncate text-sm font-semibold">{item.title}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {item.subtitle || "No subtitle"}
                  </p>
                </button>
              ))}
            </div>
            <div className="rounded-2xl border border-border bg-card p-7 shadow-soft">
              {active ? (
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">{active.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{active.subtitle}</p>
                  <p className="mt-6 whitespace-pre-wrap text-sm leading-relaxed">
                    {active.notes || "No notes yet."}
                  </p>
                  <div className="mt-8 flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      Updated {new Date(active.updated_at).toLocaleString()}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => remove.mutate(active.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <EmptyState
            icon="Database"
            title="Your workspace is empty"
            description={`Nothing saved under ${label} yet.`}
            action={<Button onClick={() => setOpen(true)}>Create your first item</Button>}
          />
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New {label.replace(/s$/, "")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Title</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Subtitle</Label>
              <Input
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">Notes</Label>
              <Textarea
                rows={5}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() => create.mutate()}
              disabled={!form.title.trim() || create.isPending}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
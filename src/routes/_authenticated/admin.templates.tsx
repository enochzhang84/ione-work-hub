import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/toolbox/empty-state";
import { PageHeader } from "@/components/toolbox/page-header";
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
import { useT } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/templates")({
  head: () => ({
    meta: [
      { title: "Templates — Admin Console" },
      { name: "description", content: "Publish templates to the template center." },
      { property: "og:title", content: "Templates — Admin Console" },
      { property: "og:description", content: "Publish templates to the template center." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminTemplates,
});

type Row = {
  id: string;
  title: string;
  category: string;
  description: string | null;
  enabled: boolean;
};

function AdminTemplates() {
  const t = useT();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    category: "AI Prompts",
    description: "",
    content: "",
  });

  const { data: templates = [] } = useQuery({
    queryKey: ["admin-templates"],
    queryFn: async (): Promise<Row[]> => {
      const { data, error } = await supabase
        .from("templates")
        .select("id,title,category,description,enabled")
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as Row[];
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("templates").insert({
        title: form.title.trim(),
        category: form.category,
        description: form.description || null,
        content: form.content,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setOpen(false);
      setForm({ title: "", category: "AI Prompts", description: "", content: "" });
      queryClient.invalidateQueries({ queryKey: ["admin-templates"] });
      queryClient.invalidateQueries({ queryKey: ["templates"] });
      toast.success(t("admin.templates.published"));
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("templates").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-templates"] });
      queryClient.invalidateQueries({ queryKey: ["templates"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="max-w-3xl">
      <PageHeader
        title={t("admin.templates")}
        description={t("admin.templates.desc")}
        actions={<Button onClick={() => setOpen(true)}>{t("admin.templates.new")}</Button>}
      />

      <div className="mt-7">
        {templates.length ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            {templates.map((template) => (
              <div
                key={template.id}
                className="flex items-center gap-4 border-b border-border px-5 py-4 last:border-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{template.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{template.category}</p>
                </div>
                <Button size="sm" variant="ghost" onClick={() => remove.mutate(template.id)}>
                  {t("common.delete")}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon="FileText" title={t("admin.templates.empty.title")} />
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("admin.templates.new")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">{t("common.title")}</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">{t("common.category")}</Label>
              <Input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">{t("common.description")}</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground">{t("common.content")}</Label>
              <Textarea
                rows={6}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() => create.mutate()}
              disabled={!form.title.trim() || !form.content.trim() || create.isPending}
            >
              {t("common.publish")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/toolbox/empty-state";
import { PageHeader } from "@/components/toolbox/page-header";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const CATEGORIES = ["AI Prompts", "Email", "Business", "IT", "Development", "Quotes"];

export const Route = createFileRoute("/_authenticated/app/templates")({
  head: () => ({
    meta: [
      { title: "Templates — ioneApps Toolbox" },
      { name: "description", content: "Reusable AI prompts, emails and business documents." },
      { property: "og:title", content: "Templates — ioneApps Toolbox" },
      { property: "og:description", content: "Reusable AI prompts, emails and business documents." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TemplatesPage,
});

type Template = {
  id: string;
  title: string;
  category: string;
  description: string | null;
  content: string;
};

function TemplatesPage() {
  const [category, setCategory] = useState(CATEGORIES[0]!);
  const t = useT();

  const { data: templates = [] } = useQuery({
    queryKey: ["templates"],
    queryFn: async (): Promise<Template[]> => {
      const { data, error } = await supabase
        .from("templates")
        .select("id,title,category,description,content")
        .eq("enabled", true)
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as Template[];
    },
  });

  const list = templates.filter((t) => t.category === category);

  return (
    <div>
      <PageHeader
        title={t("templates.title")}
        description={t("templates.desc")}
      />

      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={cn(
              "rounded-full border border-border px-3.5 py-1.5 text-xs font-medium transition-colors hover:bg-accent",
              category === c && "bg-accent",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-7">
        {list.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((template) => (
              <div
                key={template.id}
                className="rounded-2xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
              >
                <h3 className="text-sm font-semibold">{template.title}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {template.description}
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  className="mt-4"
                  onClick={async () => {
                    await navigator.clipboard.writeText(template.content);
                    toast.success(t("templates.copied"));
                  }}
                >
                  {t("common.copy")}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="FileText"
            title={t("templates.empty.title")}
            description={t("templates.empty.desc")}
          />
        )}
      </div>
    </div>
  );
}
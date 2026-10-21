import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "ioneApps Toolbox — Your tools. Your data. One workspace." },
      {
        name: "description",
        content:
          "A personal digital workspace: online tools, your own data, templates and an AI assistant in one calm place.",
      },
      { property: "og:title", content: "ioneApps Toolbox" },
      { property: "og:description", content: "Your tools. Your data. One workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      navigate({ to: data.session ? "/app" : "/login", replace: true });
    });
  }, [navigate]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">ioneApps Toolbox</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your tools. Your data. One workspace.</p>
      </div>
    </main>
  );
}

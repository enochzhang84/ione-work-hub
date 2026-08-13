import { createFileRoute } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/app/ai")({
  head: () => ({
    meta: [
      { title: "AI Assistant — ioneApps Toolbox" },
      { name: "description", content: "Ask anything about your tools, data and workspace." },
      { property: "og:title", content: "AI Assistant — ioneApps Toolbox" },
      { property: "og:description", content: "Ask anything about your tools, data and workspace." },
    ],
  }),
  component: AiPage,
});

function AiPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([]);

  const send = () => {
    const text = input.trim();
    if (!text) return;
    setMessages((m) => [
      ...m,
      { role: "user", text },
      {
        role: "assistant",
        text: "The AI assistant is coming next. Soon it will be able to run your tools, read your workspace data and use your templates.",
      },
    ]);
    setInput("");
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        {messages.length === 0 ? (
          <div>
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Sparkles className="size-5" strokeWidth={1.75} />
            </div>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight">AI Assistant</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Ask anything about your tools, data or workspace.
            </p>
          </div>
        ) : (
          <div className="w-full space-y-4 text-left">
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === "user"
                    ? "ml-auto max-w-[80%] rounded-2xl bg-primary px-4 py-3 text-sm text-primary-foreground"
                    : "max-w-[80%] rounded-2xl border border-border bg-card px-4 py-3 text-sm shadow-soft"
                }
              >
                {m.text}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="sticky bottom-4 mt-8 rounded-2xl border border-border glass-panel p-3 shadow-soft">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={2}
          placeholder="Ask anything about your tools, data or workspace."
          className="resize-none border-0 bg-transparent shadow-none focus-visible:ring-0"
        />
        <div className="flex justify-end">
          <Button size="sm" onClick={send} disabled={!input.trim()}>
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}
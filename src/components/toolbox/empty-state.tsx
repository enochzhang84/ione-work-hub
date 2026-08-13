import type { ReactNode } from "react";
import { ToolIcon } from "./icon";

export function EmptyState({
  icon = "Sparkles",
  title,
  description,
  action,
}: {
  icon?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-8 py-16 text-center shadow-soft">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <ToolIcon name={icon} className="size-5" />
      </div>
      <h3 className="mt-5 text-base font-semibold">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
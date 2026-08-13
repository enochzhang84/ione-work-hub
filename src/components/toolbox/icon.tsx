import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";

export function ToolIcon({ name, className }: { name?: string | null | undefined; className?: string | undefined }) {
  const registry = Icons as unknown as Record<string, LucideIcon>;
  const Cmp = (name && registry[name]) || Icons.Wrench;
  return <Cmp className={className} strokeWidth={1.75} />;
}
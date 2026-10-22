import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ExamOptionKey = "A" | "B" | "C" | "D";

export type ExamOption = {
  key: ExamOptionKey;
  text?: string | null;
  textEn?: string | null;
};

type Props = {
  options: ExamOption[];
  selected?: ExamOptionKey | null;
  onSelect?: (key: ExamOptionKey) => void;
  showTranslation?: boolean;
  /** Read-only mode for review screens. */
  readOnly?: boolean;
  /** Optional per-option state overrides (for result review). */
  stateFor?: (key: ExamOptionKey) => "correct" | "wrong" | "neutral";
};

/**
 * Unified vertical option list for all DMV exam question types.
 * Always renders one option per row (A/B/C/D) — never a horizontal grid.
 */
export function ExamOptionList({
  options,
  selected,
  onSelect,
  showTranslation = false,
  readOnly = false,
  stateFor,
}: Props) {
  return (
    <div className="space-y-3">
      {options.map(({ key, text, textEn }) => {
        const isSelected = selected === key;
        const state = stateFor?.(key) ?? "neutral";
        const showEn = (showTranslation || !!textEn) && !!textEn;
        const hasText = !!text && text.trim() !== "";

        const stateBorder =
          state === "correct"
            ? "border-primary bg-accent shadow-soft"
            : state === "wrong"
              ? "border-destructive bg-destructive/10 shadow-soft"
              : isSelected
                ? "border-primary bg-accent shadow-soft"
                : "border-border bg-card hover:border-border hover:bg-card";

        const dotClass =
          state === "correct"
            ? "bg-card border-border text-foreground"
            : state === "wrong"
              ? "bg-card border-border text-foreground"
              : isSelected
                ? "bg-card border-border text-foreground"
                : "border-border bg-card";

        return (
          <Button
            variant="outline"
            key={key}
            type="button"
            disabled={readOnly}
            onClick={() => !readOnly && onSelect?.(key)}
            className={cn(
              "h-auto whitespace-normal w-full text-left rounded-lg border p-4 md:p-5 flex items-start gap-4 transition-all",
              stateBorder,
              readOnly && "cursor-default disabled:opacity-100",
            )}
          >
            <span
              className={cn(
                "shrink-0 h-6 w-6 rounded-full grid place-items-center text-[11px] mt-0.5 border-2 transition-colors",
                dotClass,
              )}
            >
              {(isSelected || state !== "neutral") && (
                <span className="h-2 w-2 rounded-full bg-foreground" />
              )}
            </span>
            <div className="flex-1 min-w-0 flex gap-2">
              <span
                className={cn(
                  "font-semibold",
                  state === "correct"
                    ? "text-foreground"
                    : state === "wrong"
                      ? "text-foreground"
                      : isSelected
                        ? "text-foreground"
                        : "text-foreground",
                )}
              >
                {key}.
              </span>
              <div className="min-w-0 flex-1">
                {hasText ? (
                  <div
                    className={cn(
                      "text-sm md:text-base leading-relaxed whitespace-pre-wrap",
                      isSelected || state !== "neutral" ? "text-foreground" : "text-foreground",
                    )}
                  >
                    {text}
                  </div>
                ) : (
                  <div className="text-sm md:text-base text-foreground italic">选项 {key}</div>
                )}
                {showEn && (
                  <div className="mt-1 text-xs md:text-sm text-foreground italic leading-relaxed whitespace-pre-wrap">
                    {textEn}
                  </div>
                )}
              </div>
            </div>
          </Button>
        );
      })}
    </div>
  );
}

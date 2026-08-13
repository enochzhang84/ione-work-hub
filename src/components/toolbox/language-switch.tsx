import { LANGUAGES, useLanguage } from "@/i18n";
import { cn } from "@/lib/utils";

/** Compact EN / 中文 toggle for public pages. */
export function LanguageSwitch({ className }: { className?: string }) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border border-border bg-card p-0.5 shadow-soft",
        className,
      )}
    >
      {LANGUAGES.map((item) => (
        <button
          key={item.code}
          type="button"
          onClick={() => setLanguage(item.code)}
          aria-pressed={language === item.code}
          className={cn(
            "rounded-full px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground",
            language === item.code && "bg-accent text-foreground",
          )}
        >
          {t(item.shortKey)}
        </button>
      ))}
    </div>
  );
}
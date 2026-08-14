import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function siteHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function faviconFor(url: string) {
  const host = siteHost(url);
  if (!host || host === url) return null;
  return `https://www.google.com/s2/favicons?domain=${host}&sz=128`;
}

/** Uploaded icon -> favicon -> initial letter. Never shows a broken image. */
export function SiteIcon({
  name,
  url,
  iconUrl,
  className,
}: {
  name: string;
  url: string;
  iconUrl?: string | null;
  className?: string;
}) {
  const sources = [iconUrl, faviconFor(url)].filter(Boolean) as string[];
  const [index, setIndex] = useState(0);

  useEffect(() => setIndex(0), [iconUrl, url]);

  const src = sources[index];

  return (
    <span
      className={cn(
        "flex items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-card shadow-soft",
        className,
      )}
    >
      {src ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          className="size-1/2 object-contain"
          onError={() => setIndex((i) => i + 1)}
        />
      ) : (
        <span className="text-base font-semibold uppercase text-muted-foreground">
          {name.slice(0, 1)}
        </span>
      )}
    </span>
  );
}

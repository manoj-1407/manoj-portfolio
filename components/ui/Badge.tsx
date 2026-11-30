import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Small mono metadata chip. Hairline outline, never a filled pill (§3.2). */
export function Badge({
  children,
  className,
  tone = "default",
}: {
  children: ReactNode;
  className?: string;
  tone?: "default" | "accent" | "live";
}) {
  const tones = {
    default: "border-line text-muted",
    accent: "border-accent/60 text-accent",
    live: "border-accent-2/60 text-accent-2",
  } as const;

  return (
    <span
      className={cn(
        "type-mono inline-flex items-center gap-1.5 border px-2 py-1 leading-none",
        tones[tone],
        className,
      )}
    >
      {tone === "live" && (
        <span
          aria-hidden
          className="size-1.5 rounded-full bg-accent-2"
          style={{ animation: "marquee-pulse 2s var(--ease-out) infinite" }}
        />
      )}
      {children}
    </span>
  );
}

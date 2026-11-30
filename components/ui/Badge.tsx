import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Small mono metadata chip. Rounded "clay" pill, warm and tactile. */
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
    default: "text-muted",
    accent: "text-accent",
    live: "text-accent-2",
  } as const;

  return (
    <span
      className={cn(
        "clay-chip type-mono inline-flex items-center gap-1.5 px-2.5 py-1 leading-none",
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

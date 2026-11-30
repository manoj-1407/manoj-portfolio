import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Page-width wrapper with the shared gutter (§3.5). */
export function Container({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: ElementType;
}) {
  return (
    <Tag className={cn("mx-auto w-full max-w-[var(--container)] px-[var(--gutter)]", className)}>
      {children}
    </Tag>
  );
}

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** A hairline rule with an optional mono annotation, used between rows. */
export function Divider({ label, className }: { label?: ReactNode; className?: string }) {
  if (!label) return <hr className={cn("border-0 border-t border-line", className)} />;
  return (
    <div className={cn("flex items-center gap-4", className)}>
      <hr className="flex-1 border-0 border-t border-line" />
      <span className="type-label shrink-0">{label}</span>
      <hr className="flex-1 border-0 border-t border-line" />
    </div>
  );
}

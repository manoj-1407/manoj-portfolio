import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { Reveal } from "./Reveal";

/**
 * A page section with an optional heading row (mono label + display title).
 * Sections are separated by hairlines rather than heavy cards.
 */
export function Section({
  children,
  className,
  label,
  title,
  action,
  id,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
  title?: ReactNode;
  action?: ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn("border-t border-line py-[var(--space-6)] md:py-[var(--space-7)]", className)}
    >
      {(label || title || action) && (
        <Reveal as="header" className="mb-[var(--space-4)] flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[42rem]">
            {label && (
              <p className="type-label mb-3 flex items-center gap-2">
                <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                {label}
              </p>
            )}
            {title && <h2 className="type-h2">{title}</h2>}
          </div>
          {action}
        </Reveal>
      )}
      {children}
    </section>
  );
}

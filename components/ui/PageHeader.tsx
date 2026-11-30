import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

/**
 * The opening block of a standalone page: mono label, display title, optional
 * standfirst and an optional right-aligned action. Keeps every inner page's
 * masthead consistent.
 */
export function PageHeader({
  label,
  title,
  intro,
  action,
}: {
  label?: string;
  title: ReactNode;
  intro?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="py-[var(--space-6)] md:py-[var(--space-7)]">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-[48rem]">
          {label && (
            <Reveal as="p" className="type-label mb-3 flex items-center gap-2">
              <span aria-hidden className="size-1.5 rounded-full bg-accent" />
              {label}
            </Reveal>
          )}
          <Reveal delay={80}>
            <h1 className="type-display max-w-[24ch]">{title}</h1>
          </Reveal>
          {intro && (
            <Reveal delay={160}>
              <p className="measure mt-6 text-lg text-muted">{intro}</p>
            </Reveal>
          )}
        </div>
        {action && <Reveal delay={220}>{action}</Reveal>}
      </div>
    </header>
  );
}

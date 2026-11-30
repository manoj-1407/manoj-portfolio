import type { ReactNode } from "react";

/**
 * The opening block of a standalone page: mono label, display title, optional
 * standfirst and an optional right-aligned action. Keeps every inner page's
 * masthead consistent (§3.5).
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
    <header className="flex flex-wrap items-end justify-between gap-6 py-[var(--space-6)]">
      <div className="max-w-[48rem]">
        {label && <p className="type-label mb-3">{label}</p>}
        <h1 className="type-display max-w-[22ch]">{title}</h1>
        {intro && <p className="measure mt-6 text-lg text-muted">{intro}</p>}
      </div>
      {action}
    </header>
  );
}

import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { site } from "@/content/site";

/**
 * Hero (§3.7). One-line positioning, a proof line drawn from verified facts,
 * two CTAs and an availability badge. The Raft visual is injected via `children`
 * so the core hero ships without it (§11 Phase 1) and Phase 2 slots it in.
 */
export function Hero({ children }: { children?: ReactNode }) {
  return (
    <section className="grid gap-12 pt-[var(--space-5)] pb-[var(--space-6)] md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:items-center md:gap-16 md:pt-[var(--space-6)]">
      <div>
        {site.availability.available && (
          <Badge tone="live" className="mb-6">
            {site.availability.label}
          </Badge>
        )}

        <h1 className="type-display max-w-[16ch]">{site.positioning}</h1>

        <p className="measure mt-6 text-lg text-muted">{site.proof}</p>

        <div className="mt-9 flex flex-wrap gap-3">
          <Button href={site.cta.primary.href} variant="primary">
            {site.cta.primary.label}
          </Button>
          <Button href={site.cta.secondary.href}>{site.cta.secondary.label}</Button>
        </div>
      </div>

      {children && <div className="order-first md:order-last">{children}</div>}
    </section>
  );
}

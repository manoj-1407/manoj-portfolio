import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { MaskReveal, Reveal } from "@/components/ui/Reveal";
import { HeroArt } from "@/components/sections/HeroArt";
import { site } from "@/content/site";

/**
 * Hero: a live generative backdrop, one-line positioning, a note on how I
 * learn, two CTAs, an availability badge and a "currently" card.
 */
export function Hero() {
  return (
    <section className="relative grid gap-12 pt-[var(--space-5)] pb-[var(--space-7)] md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-center md:gap-16 md:pt-[var(--space-7)]">
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0 opacity-70">
        <HeroArt />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-0 z-0 h-72 w-72 rounded-full bg-accent/15 blur-[110px] md:h-96 md:w-96"
      />

      <div className="relative z-10">
        {site.availability.available && (
          <Reveal className="mb-6 inline-block">
            <Badge tone="live">{site.availability.label}</Badge>
          </Reveal>
        )}

        <h1 className="type-display">
          <MaskReveal>Hi, I&apos;m</MaskReveal>
          <MaskReveal delay={90}>
            <span className="italic-accent">Manoj</span> —
          </MaskReveal>
          <MaskReveal delay={180}>still curious.</MaskReveal>
        </h1>

        <Reveal delay={260}>
          <p className="measure mt-6 text-lg text-muted">{site.positioning}</p>
        </Reveal>

        <Reveal delay={340}>
          <p className="measure mt-4 text-muted">{site.proof}</p>
        </Reveal>

        <Reveal delay={420} className="mt-9 flex flex-wrap gap-3">
          <Button href={site.cta.primary.href} variant="primary">
            {site.cta.primary.label}
          </Button>
          <Button href={site.cta.secondary.href}>{site.cta.secondary.label}</Button>
        </Reveal>
      </div>

      <Reveal variant="scale" delay={200} className="relative z-10 order-first md:order-last">
        <div className="glass-card rounded-3xl p-8 md:p-10">
          <p className="type-label mb-4">Currently</p>
          <ul className="flex flex-col gap-4">
            <li className="flex items-start gap-3">
              <span aria-hidden className="mt-1 text-accent">
                ◆
              </span>
              <span className="text-ink">
                Studying <strong>Computer Science</strong> at Geethanjali College of Engineering and
                Technology.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span aria-hidden className="mt-1 text-accent-2">
                ◆
              </span>
              <span className="text-ink">
                Building small things to see how they work — from storage engines to odd side experiments.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span aria-hidden className="mt-1 text-gold">
                ◆
              </span>
              <span className="text-ink">
                Sending small fixes upstream to open-source projects I use, and learning from the people who
                review them.
              </span>
            </li>
          </ul>
        </div>
      </Reveal>
    </section>
  );
}

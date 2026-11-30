import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
    <section className="relative grid gap-10 pt-8 pb-16 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:items-center md:gap-14 md:pt-20 md:pb-24">
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0 opacity-70">
        <HeroArt />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-0 z-0 h-64 w-64 rounded-full bg-accent/15 blur-[100px] md:h-96 md:w-96"
      />

      <div className="relative z-10 min-w-0">
        {site.availability.available && (
          <Reveal className="mb-5 inline-block md:mb-6">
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
          <p className="measure mt-5 text-base leading-relaxed text-muted sm:mt-6 sm:text-lg">
            {site.positioning}
          </p>
        </Reveal>

        <Reveal delay={340}>
          <p className="measure mt-3.5 text-sm leading-relaxed text-muted sm:mt-4 sm:text-base">
            {site.proof}
          </p>
        </Reveal>

        <Reveal delay={420} className="mt-7 flex flex-wrap gap-3 sm:mt-9">
          <Button href={site.cta.primary.href} variant="primary">
            {site.cta.primary.label}
          </Button>
          <Button href={site.cta.secondary.href}>{site.cta.secondary.label}</Button>
        </Reveal>
      </div>

      <Reveal variant="scale" delay={200} className="relative z-10 min-w-0 md:order-last">
        <div className="glass-card rounded-3xl p-6 sm:p-8 md:p-9">
          <div className="mb-5 flex items-center justify-between gap-3 border-b border-line pb-3.5">
            <p className="type-label flex items-center gap-2">
              <span aria-hidden className="size-1.5 rounded-full bg-accent-2" />
              Currently
            </p>
            <Link
              href="/now"
              className="type-mono inline-flex items-center gap-1 text-xs text-muted transition-colors hover:text-accent"
            >
              Now <ArrowUpRight aria-hidden className="size-3.5" strokeWidth={1.5} />
            </Link>
          </div>
          <ul className="flex flex-col gap-4 text-sm sm:text-base">
            <li className="flex items-start gap-3">
              <span aria-hidden className="mt-1 shrink-0 text-accent">
                ◆
              </span>
              <span className="text-ink">
                Studying <strong>Computer Science</strong> at Geethanjali College of Engineering and
                Technology.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span aria-hidden className="mt-1 shrink-0 text-accent-2">
                ◆
              </span>
              <span className="text-ink">
                Building small things to see how they work — from storage engines to odd side experiments.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span aria-hidden className="mt-1 shrink-0 text-gold">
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

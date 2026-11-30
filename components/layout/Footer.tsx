import Link from "next/link";
import { BrandMark } from "@/components/ui/BrandMark";
import { Container } from "@/components/ui/Container";
import { IconLink } from "@/components/ui/IconLink";
import { links, nav, site } from "@/content/site";

/** Global footer: a warm closing note, navigation, and a short colophon. */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print mt-auto border-t border-line py-[var(--space-6)]">
      <Container>
        <p className="type-display max-w-[22ch] text-[clamp(2rem,6vw,4rem)] leading-[0.98]">
          Still <span className="italic-accent">curious</span>. Still
          <br />
          exploring.
        </p>

        <div className="mt-[var(--space-5)] grid gap-10 sm:grid-cols-2 md:grid-cols-[1.3fr_1fr_1fr]">
          <div className="min-w-0 sm:col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <BrandMark className="size-7 shrink-0" />
              <p className="font-[family-name:var(--font-display)] text-2xl font-medium">{site.name}</p>
            </div>
            <p className="measure mt-3 text-sm text-muted">{site.positioning}</p>
            <ul className="mt-5 flex flex-col gap-2">
              {links.map((link) => (
                <li key={link.label}>
                  <IconLink link={link} />
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <p className="type-label mb-3">Explore</p>
            <ul className="flex flex-col gap-2 text-sm">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-muted transition-colors hover:text-accent">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <p className="type-label mb-3">Say hello</p>
            <p className="text-sm text-ink">{site.availability.label}</p>
            <p className="measure mt-2 text-sm text-muted">{site.availability.detail}</p>
            <p className="type-mono mt-6 text-muted">
              © {year} {site.name}
            </p>
            <p className="type-mono mt-1 text-muted">Built with Next.js. No trackers.</p>
          </div>
        </div>
      </Container>
    </footer>
  );
}

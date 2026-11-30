import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { IconLink } from "@/components/ui/IconLink";
import { isPlaceholder, links, nav, site } from "@/content/site";

/** Global footer (§2): navigation, direct links, availability, colophon. */
export function Footer() {
  const year = 2026;

  return (
    <footer className="no-print mt-auto border-t border-line py-[var(--space-5)]">
      <Container>
        <div className="grid gap-8 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <p className="type-label mb-3">Contact</p>
            <p className="measure text-sm text-muted">{site.responseTime}</p>
            <ul className="mt-4 flex flex-col gap-2">
              {links.map((link) => (
                <li key={link.label}>
                  <IconLink link={link} />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="type-label mb-3">Pages</p>
            <ul className="flex flex-col gap-2 text-sm">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-muted transition-colors hover:text-ink">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="type-label mb-3">Status</p>
            {site.availability.available && !isPlaceholder(site.availability.label) ? (
              <Badge tone="live">{site.availability.label}</Badge>
            ) : (
              <Badge>Not taking new work</Badge>
            )}
            <p className="type-mono mt-6 text-muted">
              © {year} {site.name}
            </p>
            <p className="type-mono mt-1 text-muted">Built with Next.js. No trackers, no cookie banner.</p>
          </div>
        </div>
      </Container>
    </footer>
  );
}

import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { nav } from "@/content/site";
import Link from "next/link";

export default function NotFound() {
  return (
    <Container className="py-[var(--space-7)]">
      <p className="type-label mb-3">Error 404</p>
      <h1 className="type-display max-w-[18ch]">This page is not here.</h1>
      <p className="measure mt-6 text-lg text-muted">
        The link may be old, or the address may have a typo. Everything on the site is reachable from the
        pages below.
      </p>

      <div className="mt-8">
        <Button href="/" variant="primary">
          Back to home
        </Button>
      </div>

      <nav aria-label="All pages" className="mt-[var(--space-6)] border-t border-line pt-6">
        <p className="type-label mb-4">Pages</p>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          {nav.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="text-muted transition-colors hover:text-accent">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Container>
  );
}

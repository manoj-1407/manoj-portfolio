import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { nav, site } from "@/content/site";
import { CommandPalette, type CommandItem } from "./CommandPalette";
import { MobileNav } from "./MobileNav";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";

/** Sticky, minimal header (§2): wordmark, primary nav, palette, theme toggle. */
export function Header({ commandItems }: { commandItems: CommandItem[] }) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <Link href="/" className="font-[family-name:var(--font-display)] text-lg tracking-tight">
            {site.name}
          </Link>
          <span aria-hidden className="type-label hidden sm:inline">
            {site.handle}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <NavLinks items={nav} className="hidden md:block" />
          <CommandPalette items={commandItems} />
          <ThemeToggle />
          <MobileNav items={nav} />
        </div>
      </Container>
    </header>
  );
}

import Link from "next/link";
import { nav, site } from "@/content/site";
import { BrandMark } from "@/components/ui/BrandMark";
import { MobileNav } from "./MobileNav";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";

/** Sticky, floating glass header: wordmark, primary nav, theme toggle. */
export function Header() {
  return (
    <header className="no-print sticky top-0 z-40 px-[var(--gutter)] pt-3 pb-3">
      <div className="glass-card mx-auto flex h-14 w-full max-w-[var(--container)] items-center justify-between gap-3 rounded-full pr-2 pl-5">
        <Link href="/" className="group flex items-center gap-2" aria-label={`${site.name} — home`}>
          <BrandMark className="size-7 shrink-0 transition-transform duration-300 group-hover:-rotate-6" />
          <span className="font-[family-name:var(--font-display)] text-lg font-medium tracking-tight transition-colors group-hover:text-accent">
            {site.shortName}
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <NavLinks items={nav} className="hidden md:block" />
          <ThemeToggle />
          <MobileNav items={nav} />
        </div>
      </div>
    </header>
  );
}

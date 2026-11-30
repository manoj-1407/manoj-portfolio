"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { NavItem } from "@/content/site";

/** Mobile navigation drawer. Closes on route change (via link click) and on Escape. */
export function MobileNav({ items }: { items: readonly NavItem[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-11 items-center justify-center border border-transparent text-muted transition-colors hover:border-line hover:text-ink"
      >
        {open ? (
          <X aria-hidden className="size-5" strokeWidth={1.5} />
        ) : (
          <Menu aria-hidden className="size-5" strokeWidth={1.5} />
        )}
      </button>

      <div
        id="mobile-nav"
        hidden={!open}
        className={cn(
          "absolute inset-x-0 top-full border-b border-line bg-bg px-[var(--gutter)] py-4",
          open ? "block" : "hidden",
        )}
      >
        <nav aria-label="Primary">
          <ul className="flex flex-col">
            {items.map((item) => (
              <li key={item.href} className="border-b border-line last:border-0">
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="block py-3 text-lg"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

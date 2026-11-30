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
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
        className="relative z-50 inline-flex size-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-2/70"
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
          "fixed inset-0 top-0 z-40 flex flex-col justify-center gap-1 px-[var(--gutter)]",
          "transition-opacity duration-300",
          open ? "block opacity-100" : "hidden opacity-0",
        )}
      >
        <div aria-hidden className="absolute inset-0 -z-10 bg-bg/85 backdrop-blur-2xl" />
        <nav aria-label="Primary">
          <ul className="flex flex-col gap-1">
            {items.map((item, index) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "type-display block py-2 text-[clamp(2rem,10vw,3.5rem)] leading-tight transition-colors",
                      active ? "text-accent" : "text-ink hover:text-accent",
                    )}
                  >
                    <span className="type-label mr-3 align-super text-[0.6rem]">0{index + 1}</span>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { IconLink } from "@/components/ui/IconLink";
import { cn } from "@/lib/utils/cn";
import { links, site, type NavItem } from "@/content/site";

const emptySubscribe = () => () => {};

/**
 * Full-screen mobile navigation drawer.
 *
 * Uses a React Portal so the overlay escapes the Header's `backdrop-filter`
 * containing block (which otherwise traps `fixed` descendants inside the 56px
 * pill). The inner nav intentionally uses `aria-label="Mobile"` to avoid
 * matching the same ARIA query as the desktop NavLinks nav ("Primary").
 *
 * Visibility is driven by `data-open` + CSS `visibility`/`opacity` so we
 * never fight the `hidden` attribute vs Tailwind's `flex` utility.
 */
export function MobileNav({ items }: { items: readonly NavItem[] }) {
  const [open, setOpen] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    const id = setTimeout(() => closeRef.current?.focus(), 20);
    return () => {
      clearTimeout(id);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const closeMenu = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const drawer = mounted
    ? createPortal(
        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          aria-hidden={!open}
          data-open={open}
          inert={!open}
          className="mobile-nav-drawer fixed inset-0 z-[200] flex flex-col justify-between overflow-y-auto px-[var(--gutter)] pt-4 pb-8 md:hidden"
        >
          {/* Top bar */}
          <div className="mx-auto flex h-14 w-full max-w-[var(--container)] items-center justify-between pr-2 pl-5">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5"
              aria-label={`${site.name} — home`}
              tabIndex={open ? 0 : -1}
            >
              <BrandMark className="size-7 shrink-0" />
              <span className="font-[family-name:var(--font-display)] text-lg font-medium tracking-tight text-ink">
                {site.shortName}
              </span>
            </Link>
            <button
              ref={closeRef}
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              tabIndex={open ? 0 : -1}
              className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface/80 text-ink transition-colors hover:border-accent/40 hover:text-accent"
            >
              <X aria-hidden className="size-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Nav links — aria-label="Mobile" keeps this ARIA-distinct from desktop "Primary" nav */}
          <nav aria-label="Mobile" className="my-auto py-8">
            <ul className="flex flex-col gap-1">
              {items.map((item, index) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(`${item.href}/`));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      tabIndex={open ? 0 : -1}
                      className={cn(
                        "type-display inline-flex min-h-12 items-baseline gap-3 py-2 text-[clamp(2rem,8.5vw,3rem)] leading-tight transition-colors",
                        active ? "text-accent" : "text-ink hover:text-accent",
                      )}
                    >
                      <span className="type-mono text-xs text-muted">0{index + 1}</span>
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Footer links */}
          <div className="border-t border-line pt-5">
            <p className="type-label mb-3">Connect</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {links.map((link) => (
                <li key={link.label}>
                  <IconLink link={link} />
                </li>
              ))}
            </ul>
          </div>
        </div>,
        document.body,
      )
    : null;

  return (
    <div className="md:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
        className="relative inline-flex size-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-2/70"
      >
        {open ? (
          <X aria-hidden className="size-5" strokeWidth={1.5} />
        ) : (
          <Menu aria-hidden className="size-5" strokeWidth={1.5} />
        )}
      </button>
      {drawer}
    </div>
  );
}

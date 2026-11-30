/**
 * Keyboard-only affordance: the skip link is visually hidden until focused.
 * No JS — the focus styles reveal it.
 */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:border focus:border-line focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:shadow-[var(--shadow-2)]"
    >
      Skip to content
    </a>
  );
}

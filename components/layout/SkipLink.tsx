/**
 * Keyboard-only affordance: the skip link is visually hidden until focused
 * (§3.12). No JS — the focus styles reveal it.
 */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:border focus:border-line focus:bg-bg focus:px-4 focus:py-2 focus:text-sm"
    >
      Skip to content
    </a>
  );
}

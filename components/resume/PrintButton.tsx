"use client";

/**
 * The résumé page is print-optimised (see the `no-print` helpers and the print
 * rules in globals.css), so the download affordance is the browser's own
 * "Save as PDF". This keeps the résumé in one place instead of a stale PDF
 * that drifts from the page (§3.10).
 */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex min-h-11 items-center justify-center gap-2 border border-line px-5 text-[0.9375rem] font-medium tracking-tight transition-colors hover:border-ink/60 hover:bg-surface"
    >
      Download as PDF
    </button>
  );
}

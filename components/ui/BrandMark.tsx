/**
 * The site's brand mark: a timeless architectural "M" monogram with a four-point
 * compass diamond nestled in the crest, framed by a delicate hairline ring.
 * Rendered in the theme's own tokens so it adapts cleanly across light and dark.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden focusable="false" className={className}>
      <circle cx="32" cy="32" r="29.5" strokeWidth="1.75" className="stroke-line-strong" />
      <path
        d="M19 43.5V22.5L32 35.5L45 22.5V43.5"
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-ink"
      />
      <path
        d="M32 15.5L34.3 20.2L39 22.5L34.3 24.8L32 29.5L29.7 24.8L25 22.5L29.7 20.2Z"
        className="fill-accent"
      />
    </svg>
  );
}

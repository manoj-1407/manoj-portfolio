/**
 * The site's brand mark: a wax-seal roundel carrying an "M" monogram, ringed
 * in the second accent. Rendered in the theme's own tokens so it inherits the
 * palette in both light and dark themes and always stays legible.
 *
 * The matching favicon (`/icon.svg`) is the same mark on a parchment plate.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden focusable="false" className={className}>
      <circle cx="32" cy="32" r="31" className="fill-accent" />
      <circle cx="32" cy="32" r="23.5" fill="none" strokeWidth="3.4" className="stroke-accent-2" />
      <path
        d="M21 43V21.5l11 10.4 11-10.4V43"
        fill="none"
        strokeWidth="6.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-bg"
      />
    </svg>
  );
}

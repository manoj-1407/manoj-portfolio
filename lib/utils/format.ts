/**
 * Formatting helpers. All date output is pinned to UTC so that the same markup
 * is produced on the server and the client — no hydration mismatches.
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** "2026-01-18" → "18 Jan 2026". */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  const monthIndex = Number(month) - 1;
  if (!year || Number.isNaN(monthIndex) || !MONTHS[monthIndex]) return iso;
  return `${Number(day)} ${MONTHS[monthIndex]} ${year}`;
}

/** Machine-readable date for `<time datetime>` and RSS. */
export function isoDate(iso: string): string {
  return iso;
}

/** Snake/kebab-case label → "Title Case" for stack chips and filters. */
export function titleCase(value: string): string {
  return value
    .split(/[_\s-]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function pluralise(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`);
}

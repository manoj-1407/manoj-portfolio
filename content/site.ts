/**
 * Site-wide, code-free content. Everything a non-developer would want to edit
 * (positioning, navigation, availability flag, social links, section toggles)
 * lives here. See PORTFOLIO_SPEC.md §8.
 *
 * Values marked `TODO(manoj)` are intentionally unresolved inputs from §12.4.
 */

export type NavItem = {
  href: string;
  label: string;
};

export type SiteLink = {
  /** Human label. */
  label: string;
  /** Absolute URL, `mailto:` or `TODO(manoj)` sentinel. */
  href: string;
  /** Icon key resolved in components/ui/IconLink. */
  icon: "github" | "linkedin" | "mail" | "file";
};

export const site = {
  /** Canonical site URL. Overridden by NEXT_PUBLIC_SITE_URL at build time. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://manojkumar.dev",

  name: "G. Manoj Kumar",
  shortName: "Manoj",
  handle: "manoj-1407",

  /** §3.7 / §12.1 — one-line positioning. */
  positioning: "Backend and distributed systems engineer. I build things that stay up.",

  /** §3.7 — one-sentence proof line, drawn from verified §12.2 facts. */
  proof:
    "30 merged pull requests across 19 open-source repositories, including Kubescape, FluxCD, Meshery, Zulip and nushell.",

  /** Availability badge; flip `available` to hide the badge everywhere. */
  availability: {
    available: true,
    label: "Available for freelance",
    detail: "Currently taking on select backend and bug-fix work.",
  },

  /** Contact response-time promise shown on the contact page (§3.10). */
  responseTime: "I reply to every serious enquiry within one business day.",

  /** Primary call-to-action targets. */
  cta: {
    primary: { label: "Start a project", href: "/contact" },
    secondary: { label: "See the work", href: "/work" },
  },

  /**
   * Section visibility. A section with no real content yet must be hidden
   * rather than shown empty (PORTFOLIO_SPEC.md §9, "Empty sections look weak").
   */
  sections: {
    work: true,
    openSource: true,
    writing: true,
    services: true,
    resume: true,
    now: true,
  },
} as const;

/** Primary navigation, in the order used by the header and command palette. */
export const nav: readonly NavItem[] = [
  { href: "/work", label: "Work" },
  { href: "/open-source", label: "Open Source" },
  { href: "/writing", label: "Writing" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/resume", label: "Resume" },
  { href: "/contact", label: "Contact" },
];

/** Direct contact links rendered in the footer and on the contact page. */
export const links: readonly SiteLink[] = [
  { label: "GitHub", href: "https://github.com/manoj-1407", icon: "github" },
  // TODO(manoj): supply the final LinkedIn profile URL.
  { label: "LinkedIn", href: "TODO(manoj)", icon: "linkedin" },
  // TODO(manoj): supply the final contact email address.
  { label: "Email", href: "TODO(manoj)", icon: "mail" },
  // The résumé lives at /resume and is print-to-PDF, so there is no stale PDF
  // to keep in sync (§3.10). See docs/DECISIONS.md ("résumé as HTML").
  { label: "Résumé", href: "/resume", icon: "file" },
];

/** True when a link value is an unresolved handover placeholder. */
export function isPlaceholder(value: string): boolean {
  return value.startsWith("TODO(");
}

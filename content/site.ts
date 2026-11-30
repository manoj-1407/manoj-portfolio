/**
 * Site-wide, code-free content. Everything a non-developer would want to edit
 * (positioning, navigation, availability flag, social links, section toggles)
 * lives here.
 */

export type NavItem = {
  href: string;
  label: string;
};

export type SiteLink = {
  /** Human label. */
  label: string;
  /** Absolute URL, `mailto:` or `tel:`. */
  href: string;
  /** Icon key resolved in components/ui/IconLink. */
  icon: "github" | "linkedin" | "mail" | "file" | "phone";
};

export const site = {
  /** Canonical site URL. Overridden by NEXT_PUBLIC_SITE_URL at build time. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://manojkumar.dev",

  name: "G. Manoj Kumar",
  shortName: "Manoj",
  handle: "manoj-1407",

  /** One-line positioning — kept intentionally humble and curious. */
  positioning:
    "Student at Geethanjali College of Engineering and Technology. A curious guy who loves to explore, experiment, and take things apart to see how they work.",

  /** One-sentence note on how I learn, drawn from real work. */
  proof:
    "I learn by building — storage engines, small distributed systems, and side experiments — and by sending small, careful fixes upstream to the open-source projects I use.",

  /** Availability badge; flip `available` to hide the badge everywhere. */
  availability: {
    available: true,
    label: "Feel free to connect",
    detail: "Always up for a conversation, a collaboration, or a new idea.",
  },

  /** Primary call-to-action targets. */
  cta: {
    primary: { label: "See the work", href: "/work" },
    secondary: { label: "About me", href: "/about" },
  },

  /**
   * Section visibility. A section with no real content yet must be hidden
   * rather than shown empty.
   */
  sections: {
    work: true,
    openSource: true,
    writing: true,
    resume: true,
    now: true,
  },
} as const;

/** Primary navigation, in the order used by the header. */
export const nav: readonly NavItem[] = [
  { href: "/work", label: "Work" },
  { href: "/open-source", label: "Open Source" },
  { href: "/thoughts", label: "Thoughts" },
  { href: "/about", label: "About" },
  { href: "/resume", label: "Resume" },
];

/** Direct contact links rendered in the footer and elsewhere. */
export const links: readonly SiteLink[] = [
  { label: "GitHub", href: "https://github.com/manoj-1407", icon: "github" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/g-manoj-kumar-50711237a/", icon: "linkedin" },
  { label: "Email", href: "mailto:manojkumar148700@gmail.com", icon: "mail" },
  { label: "Résumé", href: "/resume", icon: "file" },
];

/** True when a link value is an unresolved handover placeholder. */
export function isPlaceholder(value: string): boolean {
  return value.startsWith("TODO(");
}

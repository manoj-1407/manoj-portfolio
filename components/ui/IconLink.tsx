import { FileText, Mail, Phone } from "lucide-react";
import { isPlaceholder, type SiteLink } from "@/content/site";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";

const ICONS = {
  github: GitHubIcon,
  linkedin: LinkedInIcon,
  mail: Mail,
  file: FileText,
  phone: Phone,
} as const;

/**
 * Renders a contact link. When the value is still a `TODO(manoj)` handover
 * placeholder it renders as muted, non-interactive text instead of a broken
 * anchor.
 */
export function IconLink({ link }: { link: SiteLink }) {
  const Icon = ICONS[link.icon];

  if (isPlaceholder(link.href)) {
    return (
      <span className="type-mono inline-flex items-center gap-2 text-muted">
        <Icon aria-hidden className="size-4" strokeWidth={1.5} />
        {link.label}
        <span className="clay-chip px-1.5 py-0.5 text-[0.65rem]">pending</span>
      </span>
    );
  }

  const external = /^https?:\/\//.test(link.href);

  return (
    <a
      href={link.href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="type-mono group inline-flex items-center gap-2 text-muted transition-colors hover:text-accent"
    >
      <Icon
        aria-hidden
        className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-110"
        strokeWidth={1.5}
      />
      {link.label}
    </a>
  );
}

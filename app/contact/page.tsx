import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactForm } from "@/components/contact/ContactForm";
import { IconLink } from "@/components/ui/IconLink";
import { Badge } from "@/components/ui/Badge";
import { links, site } from "@/content/site";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Contact",
  description:
    "Start a project or ask a question. Describe the problem, the constraints and any deadline — every serious enquiry gets a reply within one business day.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <Container>
      <PageHeader
        label="Contact"
        title="Tell me what needs to work"
        intro="Describe the problem, the constraints and any deadline. The more specific the first message, the more useful the first reply."
      />

      <div className="grid gap-12 border-t border-line py-[var(--space-5)] lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-16">
        <ContactForm />

        <aside className="flex flex-col gap-8">
          <div>
            <p className="type-label mb-3">Response time</p>
            <p className="measure text-muted">{site.responseTime}</p>
          </div>

          <div>
            <p className="type-label mb-3">Direct</p>
            <ul className="flex flex-col gap-3">
              {links.map((link) => (
                <li key={link.label}>
                  <IconLink link={link} />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="type-label mb-3">Availability</p>
            {site.availability.available ? (
              <Badge tone="live">{site.availability.label}</Badge>
            ) : (
              <Badge>Not taking new work</Badge>
            )}
            <p className="measure mt-3 text-sm text-muted">{site.availability.detail}</p>
          </div>

          <div>
            <p className="type-label mb-3">How this works</p>
            <p className="measure text-sm text-muted">
              Your message is validated, rate-limited and stored before anything else happens. Your IP address
              is hashed with a rotating salt — never stored raw.
            </p>
          </div>
        </aside>
      </div>
    </Container>
  );
}

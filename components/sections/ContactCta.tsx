import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { IconLink } from "@/components/ui/IconLink";
import { links, site } from "@/content/site";

/** Closing conversion block (§3.10 "contact CTA"). */
export function ContactCta() {
  return (
    <Section label="Contact">
      <div className="grid gap-8 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-end">
        <div>
          <h2 className="type-h2 max-w-[20ch]">Have something that needs to keep working?</h2>
          <p className="measure mt-4 text-muted">{site.responseTime}</p>
        </div>
        <div className="flex flex-col gap-4">
          <Button href="/contact" variant="primary" className="self-start">
            Start a project
          </Button>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {links.slice(0, 3).map((link) => (
              <li key={link.label}>
                <IconLink link={link} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

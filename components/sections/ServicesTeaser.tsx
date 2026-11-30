import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { services } from "@/content/services";

/** Services teaser linking through to the full services page (§3.10). */
export function ServicesTeaser() {
  return (
    <Section
      label="Services"
      title="How I can help"
      action={
        <Button href="/services" variant="ghost">
          Services and process →
        </Button>
      }
    >
      <ul className="grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2">
        {services.slice(0, 4).map((service) => (
          <li key={service.slug} className="bg-bg p-6">
            <h3 className="text-lg">{service.title}</h3>
            <p className="mt-2 text-sm text-muted">{service.short}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

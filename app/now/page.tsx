import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { nowItems, nowReading, nowUpdated } from "@/content/now";
import { buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = buildMetadata({
  title: "Now",
  description: "What G. Manoj Kumar is working on right now — projects, open-source work and availability.",
  path: "/now",
});

export default function NowPage() {
  return (
    <Container>
      <PageHeader
        label="Now"
        title="What I am working on"
        intro={`A snapshot, not a feed. Last updated ${formatDate(nowUpdated)}.`}
      />

      <dl className="border-t border-line">
        {nowItems.map((item) => (
          <div
            key={item.heading}
            className="grid gap-2 border-b border-line py-6 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8"
          >
            <dt className="type-h3">{item.heading}</dt>
            <dd className="measure text-muted">{item.body}</dd>
          </div>
        ))}
      </dl>

      <section className="py-[var(--space-5)]">
        <p className="type-label mb-4">Reading</p>
        <ul className="flex flex-col gap-2">
          {nowReading.map((title) => (
            <li key={title} className="measure text-muted">
              {title}
            </li>
          ))}
        </ul>
      </section>

      <div className="border-t border-line py-[var(--space-5)]">
        <Button href="/contact" variant="primary">
          Start a project
        </Button>
      </div>
    </Container>
  );
}

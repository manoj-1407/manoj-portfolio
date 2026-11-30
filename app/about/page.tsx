import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { Timeline } from "@/components/about/Timeline";
import { IconLink } from "@/components/ui/IconLink";
import { Badge } from "@/components/ui/Badge";
import { links, site } from "@/content/site";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "About",
  description:
    "G. Manoj Kumar is a backend and distributed systems engineer working in Go, Java and Python, with 30 merged pull requests across 19 open-source repositories.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <Container>
      <PageHeader
        label="About"
        title="I build backend systems and fix the ones that break."
        intro="Most of my work happens where correctness matters: storage engines, consensus, event pipelines and the ordinary code that has to keep running after everyone has gone home."
      />

      <Section label="The short version">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="prose-editorial">
            <p>
              I am a computer-science undergraduate at Geethanjali College of Engineering and Technology, and
              I spend most of my time building things that are meant to survive failure: an LSM-tree storage
              engine with a Raft layer, a saga orchestrator that claims work without blocking, and services
              that move data between queues, caches and databases without losing it.
            </p>
            <p>
              The other half of my time goes upstream. {site.proof} Reading other people&rsquo;s code,
              reproducing a bug, and landing a small, correct fix is the fastest way I know to learn how real
              systems are put together.
            </p>
          </div>
          <div>
            {site.availability.available && (
              <div className="mb-6">
                <Badge tone="live">{site.availability.label}</Badge>
                <p className="measure mt-3 text-sm text-muted">{site.availability.detail}</p>
              </div>
            )}
            <p className="type-label mb-3">Elsewhere</p>
            <ul className="flex flex-col gap-3">
              {links.map((link) => (
                <li key={link.label}>
                  <IconLink link={link} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section label="Timeline" title="Education and open source">
        <Timeline />
      </Section>
    </Container>
  );
}

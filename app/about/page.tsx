import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { Timeline } from "@/components/about/Timeline";
import { IconLink } from "@/components/ui/IconLink";
import { links, site } from "@/content/site";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "About",
  description:
    "G. Manoj Kumar — a curious computer science student at Geethanjali College of Engineering and Technology. I learn by building things from scratch and sending small, careful fixes upstream.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <Container>
      <PageHeader
        label="About"
        title="A curious student, building things and exploring."
        intro="I'm a computer-science undergraduate who loves taking things apart, understanding how they work, and putting them back together — usually with a few extra features."
      />

      <Section label="The short version">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="prose-editorial">
            <p>
              I&apos;m <strong>G. Manoj Kumar</strong>, a Computer Science undergraduate at{" "}
              <strong>Geethanjali College of Engineering and Technology</strong>. I&apos;m endlessly curious —
              about how databases store data, how consensus algorithms keep nodes in agreement, how exchanges
              match orders in microseconds, and how a single line of code can change the behaviour of a system
              at scale.
            </p>
            <p>
              I build things from scratch to learn the mechanisms, not just the APIs: a distributed KV store
              with an LSM-tree engine and Raft consensus, a saga orchestrator that rolls back multi-step
              workflows, a real-time order book engine, an AI-agent recovery runtime, and more.
            </p>
            <p>
              The other half of my time goes upstream. I contribute to open-source projects like Kubescape,
              FluxCD, Meshery, Zulip, go-git, ripgrep and nushell. {site.proof}
            </p>
            <p>
              I&apos;m still finding my path — exploring distributed systems, machine learning, security, and
              whatever else catches my eye. If you&apos;re building something interesting, I&apos;d love to
              hear about it.
            </p>
          </div>
          <div>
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

      <Section label="Timeline" title="Education, open source and a few detours">
        <Timeline />
      </Section>
    </Container>
  );
}

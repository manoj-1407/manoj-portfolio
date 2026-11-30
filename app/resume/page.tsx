import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { IconLink } from "@/components/ui/IconLink";
import { PrintButton } from "@/components/resume/PrintButton";
import { getOpenSource, getProjects } from "@/lib/content/loader";
import { links, site } from "@/content/site";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Résumé",
  description:
    "G. Manoj Kumar — backend and distributed systems engineer. Education, projects, open-source contributions and contact details.",
  path: "/resume",
});

const EDUCATION = [
  {
    title: "B.Tech, Computer Science and Engineering",
    org: "Geethanjali College of Engineering and Technology",
    detail: "CGPA 7.6/10 · 2024–2028",
  },
  { title: "Intermediate — 95.2%", org: "", detail: "2022" },
  { title: "Class X — 88%", org: "", detail: "2022" },
] as const;

const SKILLS = [
  "Go",
  "Java",
  "Python",
  "TypeScript",
  "PostgreSQL",
  "Kafka",
  "Redis",
  "Raft",
  "LSM-tree",
  "Kubernetes / k3s",
  "Spring Boot",
  "FastAPI",
] as const;

export default function ResumePage() {
  const projects = getProjects();
  const openSource = getOpenSource();

  return (
    <Container>
      <header className="flex flex-wrap items-end justify-between gap-6 py-[var(--space-6)]">
        <div>
          <p className="type-label mb-3">Résumé</p>
          <h1 className="type-display max-w-[20ch]">{site.name}</h1>
          <p className="measure mt-4 text-lg text-muted">{site.positioning}</p>
        </div>
        <PrintButton />
      </header>

      <div className="border-t border-line pt-[var(--space-5)]">
        <p className="type-label">Summary</p>
        <p className="measure mt-3">
          {site.proof} Focused on storage engines, consensus, event-driven backends and upstream fixes.
        </p>
      </div>

      <section className="border-t border-line py-[var(--space-5)]">
        <p className="type-label mb-5">Projects</p>
        <ul className="flex flex-col gap-6">
          {projects.map((project) => (
            <li key={project.slug} className="grid gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
              <span className="type-mono text-muted">{project.frontmatter.year}</span>
              <div>
                <h2 className="text-lg">
                  <Link href={`/work/${project.slug}`} className="transition-colors hover:text-accent">
                    {project.frontmatter.title}
                  </Link>
                </h2>
                <p className="measure mt-1 text-sm text-muted">{project.frontmatter.summary}</p>
                <p className="type-mono mt-1 text-muted">{project.frontmatter.stack.join(" · ")}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line py-[var(--space-5)]">
        <p className="type-label mb-5">Open source</p>
        <ul className="flex flex-col gap-6">
          {openSource.map((project) => (
            <li key={project.name} className="grid gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
              <span className="type-mono text-muted">{project.language ?? "—"}</span>
              <div>
                <h2 className="text-lg">{project.name}</h2>
                <p className="measure mt-1 text-sm text-muted">
                  {project.entries.length} {project.entries.length === 1 ? "contribution" : "contributions"} —{" "}
                  {project.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line py-[var(--space-5)]">
        <p className="type-label mb-5">Education</p>
        <ul className="flex flex-col gap-5">
          {EDUCATION.map((item) => (
            <li key={item.title} className="grid gap-1 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6">
              <span className="type-mono text-muted">{item.detail}</span>
              <div>
                <h2 className="text-lg">{item.title}</h2>
                {item.org && <p className="mt-1 text-sm text-muted">{item.org}</p>}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line py-[var(--space-5)]">
        <p className="type-label mb-4">Skills</p>
        <p className="type-mono text-muted">{SKILLS.join(" · ")}</p>
      </section>

      <section className="border-t border-line py-[var(--space-5)]">
        <p className="type-label mb-4">Contact</p>
        <ul className="flex flex-wrap gap-x-8 gap-y-3">
          {links.map((link) => (
            <li key={link.label}>
              <IconLink link={link} />
            </li>
          ))}
        </ul>
        <div className="no-print mt-6">
          <Button href="/contact" variant="primary">
            Start a project
          </Button>
        </div>
      </section>
    </Container>
  );
}

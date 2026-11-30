import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { WorkIndex, type WorkItem } from "@/components/work/WorkIndex";
import { getProjects } from "@/lib/content/loader";
import { buildMetadata } from "@/lib/seo";
import { pluralise } from "@/lib/utils/format";

export const metadata: Metadata = buildMetadata({
  title: "Work",
  description:
    "Things I've built and shipped — the problem, the constraints, what I got stuck on, how I got through it, and what the project was for.",
  path: "/work",
});

export default function WorkPage() {
  const items: WorkItem[] = getProjects().map((doc) => ({ slug: doc.slug, project: doc.frontmatter }));

  return (
    <Container>
      <PageHeader
        label="Selected work"
        title="Things I built to understand them"
        intro={`${items.length} ${pluralise(items.length, "project", "projects")}. Each one explains the problem, the constraints, the architecture, what actually went wrong, and how it turned out — the story, not just the result.`}
      />
      <WorkIndex items={items} />
      <div className="pb-[var(--space-6)]" />
    </Container>
  );
}

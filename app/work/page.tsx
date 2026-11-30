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
    "Case studies for backend and distributed-systems projects: the problem, the constraints, the architecture, the decisions and the tests.",
  path: "/work",
});

export default function WorkPage() {
  const items: WorkItem[] = getProjects().map((doc) => ({ slug: doc.slug, project: doc.frontmatter }));

  return (
    <Container>
      <PageHeader
        label="Selected work"
        title="Systems built and shipped"
        intro={`${items.length} ${pluralise(items.length, "case study", "case studies")}. Each one covers the problem, the constraints, the architecture and the trade-offs — evidence first, adjectives last.`}
      />
      <WorkIndex items={items} />
      <div className="pb-[var(--space-6)]" />
    </Container>
  );
}

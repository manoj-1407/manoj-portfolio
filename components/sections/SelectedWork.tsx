import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { ProjectRow } from "@/components/work/ProjectRow";
import { getFeaturedProjects } from "@/lib/content/loader";

/** "Selected work" — three featured projects as large editorial rows (§3.10). */
export function SelectedWork() {
  const projects = getFeaturedProjects(3);
  if (projects.length === 0) return null;

  return (
    <Section
      label="Selected work"
      title="Systems built and shipped"
      action={
        <Button href="/work" variant="ghost">
          All work →
        </Button>
      }
    >
      <div className="border-b border-line">
        {projects.map((project, index) => (
          <ProjectRow key={project.slug} index={index} slug={project.slug} project={project.frontmatter} />
        ))}
      </div>
    </Section>
  );
}

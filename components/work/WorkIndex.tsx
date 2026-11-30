import { ProjectRow } from "@/components/work/ProjectRow";
import type { ProjectFrontmatter } from "@/lib/content/schema";

export type WorkItem = { slug: string; project: ProjectFrontmatter };

/** Simple work index — no category filters, just the projects in order. */
export function WorkIndex({ items }: { items: WorkItem[] }) {
  return (
    <div className="mt-6 border-b border-line">
      {items.map((item, index) => (
        <ProjectRow key={item.slug} index={index} slug={item.slug} project={item.project} />
      ))}
      {items.length === 0 && <p className="border-t border-line py-10 text-muted">No projects yet.</p>}
    </div>
  );
}

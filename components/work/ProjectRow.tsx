import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils/cn";
import type { ProjectFrontmatter } from "@/lib/content/schema";

const STATUS_LABEL: Record<ProjectFrontmatter["status"], string> = {
  live: "Live",
  built: "Built",
  "in-progress": "In progress",
  archived: "Archived",
  private: "Private",
};

/** A large editorial row used on the home page and the work index (§3.10). */
export function ProjectRow({
  index,
  slug,
  project,
  showYear = true,
}: {
  index?: number;
  slug: string;
  project: ProjectFrontmatter;
  showYear?: boolean;
}) {
  return (
    <Link
      href={`/work/${slug}`}
      data-cursor="View"
      className="group grid grid-cols-1 gap-4 border-t border-line py-8 transition-colors hover:bg-surface/60 md:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-8 md:py-10"
    >
      {index !== undefined && (
        <span className="type-mono text-muted">{String(index + 1).padStart(2, "0")}</span>
      )}

      <div>
        <h3 className="type-h3 flex items-start gap-2">
          {project.title}
          <ArrowUpRight
            aria-hidden
            className="mt-1 size-5 shrink-0 text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
            strokeWidth={1.5}
          />
        </h3>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {project.category.map((category) => (
            <Badge key={category}>{category}</Badge>
          ))}
          {showYear && <span className="type-mono text-muted">{project.year}</span>}
          <span
            className={cn("type-mono", project.status === "in-progress" ? "text-accent" : "text-accent-2")}
          >
            {STATUS_LABEL[project.status]}
          </span>
        </div>
      </div>

      <div>
        <p className="measure text-muted">{project.summary}</p>
        <p className="type-mono mt-3 text-muted">{project.stack.join(" · ")}</p>
      </div>
    </Link>
  );
}

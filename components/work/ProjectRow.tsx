import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { ProjectFrontmatter } from "@/lib/content/schema";

const STATUS_LABEL: Record<ProjectFrontmatter["status"], string> = {
  live: "Live",
  built: "Built",
  "in-progress": "In progress",
  archived: "Archived",
  private: "Private",
};

/** A large editorial row used on the home page and the work index. */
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
  const num = index !== undefined ? String(index + 1).padStart(2, "0") : null;

  return (
    <Link
      href={`/work/${slug}`}
      data-cursor="View"
      className="group relative -mx-3 grid grid-cols-1 gap-3 rounded-2xl border-t border-line px-3 py-7 transition-colors hover:bg-surface/65 md:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-8 md:py-10"
    >
      {num !== null && (
        <span className="type-mono hidden text-muted transition-colors group-hover:text-accent md:block">
          {num}
        </span>
      )}

      <div className="min-w-0">
        <div className="mb-2 flex flex-wrap items-center gap-2.5 md:hidden">
          {num !== null && <span className="type-mono text-xs text-muted">{num}</span>}
          {showYear && (
            <>
              <span aria-hidden className="size-1 rounded-full bg-line-strong" />
              <span className="type-mono text-xs text-muted">{project.year}</span>
            </>
          )}
          <span aria-hidden className="size-1 rounded-full bg-line-strong" />
          <span
            className={cn(
              "type-mono text-xs",
              project.status === "in-progress" ? "text-accent" : "text-accent-2",
            )}
          >
            {STATUS_LABEL[project.status]}
          </span>
        </div>

        <h3 className="type-h3 flex items-start justify-between gap-2 md:justify-start">
          <span>{project.title}</span>
          <ArrowUpRight
            aria-hidden
            className="mt-1 size-5 shrink-0 text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
            strokeWidth={1.5}
          />
        </h3>

        <div className="mt-3 hidden flex-wrap items-center gap-3 md:flex">
          {showYear && <span className="type-mono text-muted">{project.year}</span>}
          <span aria-hidden className="size-1 rounded-full bg-line-strong" />
          <span
            className={cn("type-mono", project.status === "in-progress" ? "text-accent" : "text-accent-2")}
          >
            {STATUS_LABEL[project.status]}
          </span>
        </div>
      </div>

      <div className="min-w-0">
        <p className="measure text-sm leading-relaxed text-muted sm:text-base">{project.summary}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="type-mono rounded-full border border-line bg-surface/70 px-2.5 py-0.5 text-[0.72rem] text-muted"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}

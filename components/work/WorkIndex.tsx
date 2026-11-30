"use client";

import { useMemo, useState } from "react";
import { ProjectRow } from "@/components/work/ProjectRow";
import { cn } from "@/lib/utils/cn";
import type { ProjectFrontmatter } from "@/lib/content/schema";

export type WorkItem = { slug: string; project: ProjectFrontmatter };

const FILTERS = ["Backend", "Distributed", "Tooling", "Full-stack"] as const;
type Filter = "All" | (typeof FILTERS)[number];

/** Filterable work index (§3.10). Filtering is client-side over static data. */
export function WorkIndex({ items }: { items: WorkItem[] }) {
  const [filter, setFilter] = useState<Filter>("All");

  const visible = useMemo(
    () => (filter === "All" ? items : items.filter((item) => item.project.category.includes(filter))),
    [items, filter],
  );

  return (
    <div>
      <div role="group" aria-label="Filter work by category" className="flex flex-wrap gap-2">
        {(["All", ...FILTERS] as Filter[]).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
            className={cn(
              "type-mono min-h-11 border px-4 transition-colors",
              filter === option
                ? "border-accent text-accent"
                : "border-line text-muted hover:border-ink/60 hover:text-ink",
            )}
          >
            {option}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="type-mono mt-4 text-muted">
        {visible.length} {visible.length === 1 ? "project" : "projects"}
      </p>

      <div className="mt-6 border-b border-line">
        {visible.map((item, index) => (
          <ProjectRow key={item.slug} index={index} slug={item.slug} project={item.project} />
        ))}
        {visible.length === 0 && (
          <p className="border-t border-line py-10 text-muted">No projects in this category yet.</p>
        )}
      </div>
    </div>
  );
}

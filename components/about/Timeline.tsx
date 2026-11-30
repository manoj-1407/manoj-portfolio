import { ArrowUpRight } from "lucide-react";
import { getTimeline } from "@/lib/content/loader";
import { Reveal } from "@/components/ui/Reveal";
import type { TimelineEntry } from "@/lib/content/schema";

const KIND_LABEL: Record<TimelineEntry["kind"], string> = {
  education: "Education",
  "open-source": "Open source",
  project: "Project",
  award: "Award",
  moment: "Life",
};

/** Vertical education/career timeline (§3.10). Dates only where supplied. */
export function Timeline() {
  const entries = getTimeline();

  return (
    <ol className="relative border-l border-line">
      {entries.map((entry, index) => (
        <Reveal
          as="li"
          key={`${entry.year}-${entry.title}-${index}`}
          className="relative pb-10 pl-6 last:pb-0"
        >
          <span
            aria-hidden
            className="absolute top-2 -left-[5px] size-2.5 rounded-full border border-accent bg-bg"
          />
          <p className="type-label">
            {entry.year}
            {entry.month ? ` · ${entry.month}` : ""} · {KIND_LABEL[entry.kind]}
          </p>
          <h3 className="type-h3 mt-2">
            {entry.href ? (
              <a
                href={entry.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-accent"
              >
                {entry.title}
                <ArrowUpRight aria-hidden className="size-4 shrink-0" strokeWidth={1.5} />
              </a>
            ) : (
              entry.title
            )}
          </h3>
          <p className="measure mt-2 text-muted">{entry.description}</p>
        </Reveal>
      ))}
    </ol>
  );
}

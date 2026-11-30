import { getTimeline } from "@/lib/content/loader";
import type { TimelineEntry } from "@/lib/content/schema";

const KIND_LABEL: Record<TimelineEntry["kind"], string> = {
  education: "Education",
  "open-source": "Open source",
  project: "Project",
  award: "Award",
};

/** Vertical education/career timeline (§3.10). Dates only where supplied. */
export function Timeline() {
  const entries = getTimeline();

  return (
    <ol className="relative border-l border-line">
      {entries.map((entry, index) => (
        <li key={`${entry.year}-${entry.title}-${index}`} className="relative pb-10 pl-6 last:pb-0">
          <span
            aria-hidden
            className="absolute top-2 -left-[5px] size-2.5 rounded-full border border-accent bg-bg"
          />
          <p className="type-label">
            {entry.year}
            {entry.month ? ` · ${entry.month}` : ""} · {KIND_LABEL[entry.kind]}
          </p>
          <h3 className="type-h3 mt-2">{entry.title}</h3>
          <p className="measure mt-2 text-muted">{entry.description}</p>
        </li>
      ))}
    </ol>
  );
}

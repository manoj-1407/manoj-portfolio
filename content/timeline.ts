import type { TimelineEntry } from "@/lib/content/schema";

/**
 * Education and open-source milestones (PORTFOLIO_SPEC.md §3.10, §12.2).
 * Dates are given only where the spec supplies them — no invented months.
 * Ordered newest first.
 */
export const timeline: TimelineEntry[] = [
  {
    year: "2026",
    kind: "project",
    title: "Helios — LSM-tree and Raft, in progress",
    description:
      "Building Helios: an LSM-tree storage engine in Java alongside a Raft consensus implementation in Go, with 22 tests.",
  },
  {
    year: "2026",
    kind: "award",
    title: "HackIndia Spark 6 finalist",
    description: "Finalist among more than 1,500 teams.",
  },
  {
    year: "2025",
    kind: "open-source",
    title: "Kubescape contributions",
    description: "12 pull requests merged into Kubescape across security scanning, evidence and agent code.",
  },
  {
    year: "2025",
    kind: "open-source",
    title: "First merged pull requests",
    description:
      "Began contributing upstream; fixes merged into go-git, ripgrep, nushell, uutils and pylint among others.",
  },
  {
    year: "2024",
    kind: "education",
    title: "B.Tech, Computer Science and Engineering",
    description:
      "Geethanjali College of Engineering and Technology. CGPA 7.6/10, expected 2028.",
  },
  {
    year: "2022",
    kind: "education",
    title: "Intermediate — 95.2%",
    description: "Completed intermediate education with 95.2%.",
  },
  {
    year: "2022",
    kind: "education",
    title: "Class X — 88%",
    description: "Completed secondary education with 88%.",
  },
];

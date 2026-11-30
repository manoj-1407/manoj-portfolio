import type { TimelineEntry } from "@/lib/content/schema";

/**
 * Education, open-source and life milestones.
 *
 * Open-source dates are taken from when the pull requests actually merged on
 * GitHub (`author:manoj-1407 type:pr is:merged`), not estimated. Ordered
 * newest first.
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
    year: "2026",
    month: "Oct",
    kind: "open-source",
    title: "A week of upstream fixes",
    description:
      "Ten fixes merged in a single week across nushell, ripgrep, go-git, uutils and pylint — panics in nushell's roll, chunks, window, last and table, ignore-file handling in ripgrep, and a .gitignore globstar in go-git.",
    href: "https://github.com/search?q=author%3Amanoj-1407+is%3Apr+is%3Amerged&type=pullrequests",
  },
  {
    year: "2026",
    month: "Aug–Oct",
    kind: "open-source",
    title: "Twelve pull requests into Kubescape",
    description:
      "Evidence output for HTML, SARIF and GitLab SAST, secret-redaction flags, and fixes across the rule library, node agent, network scanner, operator and synchronizer.",
    href: "https://github.com/search?q=author%3Amanoj-1407+org%3Akubescape+is%3Apr+is%3Amerged&type=pullrequests",
  },
  {
    year: "2026",
    month: "Aug",
    kind: "open-source",
    title: "inventory.Diff in FluxCD",
    description:
      "Rewrote the inventory diff from O(n·m) to O(n+m) in fluxcd/kustomize-controller, with the companion change landing in the flux-operator.",
    href: "https://github.com/fluxcd/kustomize-controller/pull/1720",
  },
  {
    year: "2026",
    month: "Apr–Jun",
    kind: "open-source",
    title: "First merged pull requests",
    description:
      "The first patches landed upstream — a bulk alert-word query in Zulip and design-ID validation in Meshery. The moment reading other people's code turned into shipping code.",
    href: "https://github.com/zulip/zulip/pull/38724",
  },
  {
    year: "2025",
    kind: "moment",
    title: "Learning out loud with friends",
    description:
      "Late-night debugging, shared notes and mock interviews with friends. Most of what I know about systems I learned by explaining it to someone else until it made sense.",
  },
  {
    year: "2024",
    kind: "education",
    title: "B.Tech, Computer Science and Engineering",
    description:
      "Geethanjali College of Engineering and Technology. CGPA 7.6/10, expected 2028.",
  },
  {
    year: "2024",
    kind: "moment",
    title: "First year at Geethanjali",
    description:
      "Moved into the hostel, wrote my first real programs, and found the people I still study with. The year the curiosity turned into a plan.",
  },
  {
    year: "2022",
    kind: "education",
    title: "Intermediate — 95.2%",
    description:
      "Narayana Junior College. Completed intermediate education in the MPC stream with 95.2%.",
  },
  {
    year: "2022",
    kind: "education",
    title: "Class X — 88%",
    description: "Vignan's Bo Tree School. Completed secondary education with 88%.",
  },
];

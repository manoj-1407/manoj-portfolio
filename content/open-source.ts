import type { OpenSourceProject, OpenSourceEntry } from "@/lib/content/schema";

/**
 * Open-source contribution ledger (PORTFOLIO_SPEC.md §3.10, §12.2).
 *
 * Every entry below is a *verified* contribution recorded in the resume. PR
 * numbers and repository URLs are used verbatim where the spec supplies them;
 * contributions recorded as descriptions only (the Kubescape set) carry no
 * number or link yet — see §12.4 "confirm PR links to display".
 *
 * Do not add entries that are not corroborated by §12.2.
 */

/** Aggregate figures, taken as-is from §12.2 (never recomputed or invented). */
export const openSourceStats = {
  mergedPrs: 30,
  repositories: 19,
  kubescapePrs: 12,
} as const;

function pr(repo: string, number: number): string {
  return `${repo}/pull/${number}`;
}

const KUBESCAPE = "https://github.com/kubescape/kubescape";
const FLUX = "https://github.com/fluxcd/flux2";
const HAMI = "https://github.com/Project-HAMi/HAMi";
const MESHERY = "https://github.com/meshery/meshery";
const ZULIP = "https://github.com/zulip/zulip";
const GO_GIT = "https://github.com/go-git/go-git";
const RIPGREP = "https://github.com/BurntSushi/ripgrep";
const NUSHELL = "https://github.com/nushell/nushell";
const UUTILS = "https://github.com/uutils/coreutils";
const PYLINT = "https://github.com/pylint-dev/pylint";

const kubescapeEntries: OpenSourceEntry[] = [
  {
    title: "Evidence pipeline formats",
    impact: "Extended the scan evidence pipeline across HTML, SARIF and GitLab SAST outputs.",
  },
  {
    title: "Secrets redaction flags",
    impact: "Added flags to redact detected secrets from scan output.",
  },
  {
    title: "Init-container secret gap",
    impact: "Closed a detection gap where secrets mounted into init-containers were missed.",
  },
  {
    title: "Anonymizer env-var leak",
    impact: "Fixed an environment-variable leak in the anonymizer.",
  },
  {
    title: "Operator TLS reload",
    impact: "Fixed TLS certificate reload handling in the operator.",
  },
  {
    title: "Node-agent file-handle leak",
    impact: "Fixed a file-handle leak in the node-agent.",
  },
  {
    title: "Synchronizer unclosed body",
    impact: "Closed an unclosed HTTP response body in the synchronizer.",
  },
  {
    title: "Network-scanner IP range",
    impact: "Corrected IP range handling in the network scanner.",
  },
];

export const openSourceProjects: OpenSourceProject[] = [
  {
    name: "Kubescape",
    description: "Kubernetes security posture, vulnerability scanning and compliance.",
    repo: KUBESCAPE,
    language: "Go",
    entries: kubescapeEntries,
  },
  {
    name: "FluxCD",
    description: "GitOps toolkit for Kubernetes delivery.",
    repo: FLUX,
    language: "Go",
    entries: [
      {
        number: 1720,
        url: pr(FLUX, 1720),
        title: "inventory.Diff complexity",
        impact: "Rewrote inventory.Diff from O(n*m) to O(n+m) for large inventories.",
      },
      {
        number: 981,
        url: pr(FLUX, 981),
        title: "inventory.Diff follow-up",
        impact: "Companion change to the inventory.Diff optimisation.",
      },
    ],
  },
  {
    name: "HAMi",
    description: "Heterogeneous AI compute virtualisation for Kubernetes.",
    repo: HAMI,
    language: "Go",
    entries: [
      {
        number: 2616,
        url: pr(HAMI, 2616),
        title: "GPU memory metric",
        impact: "Added a GPU memory metric.",
      },
    ],
  },
  {
    name: "Meshery",
    description: "Cloud-native management plane for service meshes.",
    repo: MESHERY,
    language: "Go / JavaScript",
    entries: [
      {
        number: 19234,
        url: pr(MESHERY, 19234),
        title: "UUID validation",
        impact: "Added UUID validation.",
      },
    ],
  },
  {
    name: "Zulip",
    description: "Open-source team chat with a threaded model.",
    repo: ZULIP,
    language: "Python",
    entries: [
      {
        number: 38724,
        url: pr(ZULIP, 38724),
        title: "Bulk DELETE",
        impact: "Implemented bulk DELETE support.",
      },
    ],
  },
  {
    name: "go-git",
    description: "Pure Go implementation of Git.",
    repo: GO_GIT,
    language: "Go",
    entries: [
      {
        number: 2530,
        url: pr(GO_GIT, 2530),
        title: "Globstar matching",
        impact: "Fixed globstar (double-star) path matching, plus related follow-up fixes.",
      },
    ],
  },
  {
    name: "ripgrep",
    description: "Line-oriented search tool.",
    repo: RIPGREP,
    language: "Rust",
    entries: [
      {
        number: 3564,
        url: pr(RIPGREP, 3564),
        title: "Fix",
        impact: "Merged fix; see the pull request for details.",
      },
      {
        number: 3565,
        url: pr(RIPGREP, 3565),
        title: "Fix",
        impact: "Merged fix; see the pull request for details.",
      },
    ],
  },
  {
    name: "nushell",
    description: "A new type of shell.",
    repo: NUSHELL,
    language: "Rust",
    entries: [
      { number: 19285, url: pr(NUSHELL, 19285), title: "Crash fix", impact: "Fixed a crash." },
      { number: 19286, url: pr(NUSHELL, 19286), title: "Crash fix", impact: "Fixed a crash." },
      { number: 19288, url: pr(NUSHELL, 19288), title: "Crash fix", impact: "Fixed a crash." },
      { number: 19295, url: pr(NUSHELL, 19295), title: "Crash fix", impact: "Fixed a crash." },
      { number: 19296, url: pr(NUSHELL, 19296), title: "Crash fix", impact: "Fixed a crash." },
    ],
  },
  {
    name: "uutils",
    description: "Cross-platform Rust rewrite of the GNU coreutils.",
    repo: UUTILS,
    language: "Rust",
    entries: [
      {
        number: 15558,
        url: pr(UUTILS, 15558),
        title: "Fix",
        impact: "Merged fix; see the pull request for details.",
      },
    ],
  },
  {
    name: "pylint",
    description: "Static code analyser for Python.",
    repo: PYLINT,
    language: "Python",
    entries: [
      {
        number: 11700,
        url: pr(PYLINT, 11700),
        title: "Fix",
        impact: "Merged fix; see the pull request for details.",
      },
    ],
  },
];

/** Total highlighted entries in this ledger (used in the index header). */
export const highlightedEntryCount = openSourceProjects.reduce(
  (total, project) => total + project.entries.length,
  0,
);

import type { OpenSourceProject, OpenSourceEntry } from "@/lib/content/schema";

/**
 * Open-source contribution ledger.
 *
 * Every entry below was verified against the GitHub API
 * (`author:manoj-1407 type:pr is:merged`) — numbers, titles and repositories
 * are taken from the merged pull requests themselves, never estimated.
 *
 * Do not add an entry unless it can be corroborated the same way.
 */

/** Aggregate figures, counted from the same verified query. */
export const openSourceStats = {
  mergedPrs: 31,
  repositories: 19,
  kubescapePrs: 12,
} as const;

function pr(repo: string, number: number): string {
  return `${repo}/pull/${number}`;
}

const KUBESCAPE_ORG = "https://github.com/kubescape";
const KUBESCAPE = "https://github.com/kubescape/kubescape";
const KUBESCAPE_REGOLIBRARY = "https://github.com/kubescape/regolibrary";
const KUBESCAPE_NODE_AGENT = "https://github.com/kubescape/node-agent";
const KUBESCAPE_SCANNER = "https://github.com/kubescape/kubescape-network-scanner";
const KUBESCAPE_OPERATOR = "https://github.com/kubescape/operator";
const KUBESCAPE_SYNCHRONIZER = "https://github.com/kubescape/synchronizer";
const FLUX_ORG = "https://github.com/fluxcd";
const KUSTOMIZE_CONTROLLER = "https://github.com/fluxcd/kustomize-controller";
const FLUX_OPERATOR = "https://github.com/controlplaneio-fluxcd/flux-operator";
const HAMI = "https://github.com/Project-HAMi/HAMi";
const MESHERY = "https://github.com/meshery/meshery";
const ZULIP = "https://github.com/zulip/zulip";
const GO_GIT = "https://github.com/go-git/go-git";
const RIPGREP = "https://github.com/BurntSushi/ripgrep";
const NUSHELL = "https://github.com/nushell/nushell";
const UUTILS = "https://github.com/uutils/coreutils";
const PYLINT = "https://github.com/pylint-dev/pylint";

/**
 * Twelve merged pull requests across the Kubescape project: seven in the main
 * scanner repository, and one each in regolibrary, node-agent, the network
 * scanner, the operator and the synchronizer.
 */
const kubescapeEntries: OpenSourceEntry[] = [
  {
    number: 3032,
    url: pr(KUBESCAPE, 3032),
    title: "Evidence paths in the HTML report",
    impact: "Show the current field value inline with each evidence path in the HTML output.",
  },
  {
    number: 3062,
    url: pr(KUBESCAPE, 3062),
    title: "Evidence paths in SARIF output",
    impact: "Populate SARIF results with the current field value behind each evidence path.",
  },
  {
    number: 3182,
    url: pr(KUBESCAPE, 3182),
    title: "GitLab SAST solution field",
    impact: "Fill the GitLab SAST Solution field with fix paths and current values.",
  },
  {
    number: 3220,
    url: pr(KUBESCAPE, 3220),
    title: "Evidence and secrets flags",
    impact: "Add the --show-evidence (-E) and --show-secrets flags to the scan command.",
  },
  {
    number: 3484,
    url: pr(KUBESCAPE, 3484),
    title: "Anonymizer env-var leak",
    impact: "Anonymize environment-variable names that reference fieldRef and resourceFieldRef.",
  },
  {
    number: 3502,
    url: pr(KUBESCAPE, 3502),
    title: "Label-selector validation",
    impact: "Validate --label-selector inside ValidateCommonScanFlags.",
  },
  {
    number: 3677,
    url: pr(KUBESCAPE, 3677),
    title: "GitHub Actions annotations",
    impact: "Include evidence paths in GitHub Actions annotation messages.",
  },
  {
    number: 797,
    url: pr(KUBESCAPE_REGOLIBRARY, 797),
    title: "regolibrary — init-container secrets",
    impact: "Detect sensitive environment variables in initContainers and ephemeralContainers.",
  },
  {
    number: 1039,
    url: pr(KUBESCAPE_NODE_AGENT, 1039),
    title: "node-agent — file-handle leak",
    impact: "Close kernel variable files per entry instead of per directory.",
  },
  {
    number: 57,
    url: pr(KUBESCAPE_SCANNER, 57),
    title: "network-scanner — IP ranges",
    impact: "Expand IP ranges correctly when building the scan target list.",
  },
  {
    number: 440,
    url: pr(KUBESCAPE_OPERATOR, 440),
    title: "operator — TLS certificate reload",
    impact: "Reload the webhook TLS certificate when it rotates.",
  },
  {
    number: 187,
    url: pr(KUBESCAPE_SYNCHRONIZER, 187),
    title: "synchronizer — auth response body",
    impact: "Drain and close the auth server response body instead of leaking the connection.",
  },
];

export const openSourceProjects: OpenSourceProject[] = [
  {
    name: "Kubescape",
    description:
      "Kubernetes security posture, vulnerability scanning and compliance. My contributions span the scanner, its rule library, the node agent and the operator.",
    repo: KUBESCAPE_ORG,
    language: "Go",
    entries: kubescapeEntries,
  },
  {
    name: "FluxCD",
    description: "GitOps toolkit for Kubernetes delivery.",
    repo: FLUX_ORG,
    language: "Go",
    entries: [
      {
        number: 1720,
        url: pr(KUSTOMIZE_CONTROLLER, 1720),
        title: "inventory.Diff complexity",
        impact: "Rewrite inventory.Diff from O(n·m) to O(n+m) for large inventories.",
      },
      {
        number: 981,
        url: pr(FLUX_OPERATOR, 981),
        title: "inventory.Diff follow-up",
        impact: "Companion map-lookup change to the same diff routine in the operator.",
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
        title: "Design ID validation",
        impact: "Validate the design ID in DeleteMesheryPatternHandler.",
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
        title: "Bulk alert-word deletion",
        impact: "Use a bulk query for case-insensitive alert-word deletion.",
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
        title: "gitignore globstar",
        impact: "Read a run of asterisks in .gitignore as a globstar.",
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
        title: "Dotfile detection",
        impact: "Treat dotfiles that end in a dot as hidden.",
      },
      {
        number: 3565,
        url: pr(RIPGREP, 3565),
        title: "CI dependency",
        impact: "Install lz4 instead of the deprecated liblz4-tool package in CI.",
      },
    ],
  },
  {
    name: "nushell",
    description: "A new type of shell.",
    repo: NUSHELL,
    language: "Rust",
    entries: [
      {
        number: 19285,
        url: pr(NUSHELL, 19285),
        title: "roll — empty lists and records",
        impact: "Fix a panic in roll on empty lists and records.",
      },
      {
        number: 19286,
        url: pr(NUSHELL, 19286),
        title: "chunks — crash fix",
        impact: "Fix a crash in the chunks command.",
      },
      {
        number: 19288,
        url: pr(NUSHELL, 19288),
        title: "window — crash fix",
        impact: "Fix a crash in the window command.",
      },
      {
        number: 19295,
        url: pr(NUSHELL, 19295),
        title: "last — crash fix",
        impact: "Fix a crash in the last command.",
      },
      {
        number: 19296,
        url: pr(NUSHELL, 19296),
        title: "table --abbreviated — crash fix",
        impact: "Fix a crash in table --abbreviated.",
      },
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
        title: "tr — character classes",
        impact: "Allow any character class in set2 with -d and -s.",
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
        title: "Generated config plugins",
        impact: "Include plugins named on the command line in the generated config.",
      },
    ],
  },
];

/** Total highlighted entries in this ledger (used in the index header). */
export const highlightedEntryCount = openSourceProjects.reduce(
  (total, project) => total + project.entries.length,
  0,
);

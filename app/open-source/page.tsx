import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { getOpenSource } from "@/lib/content/loader";
import { openSourceStats, highlightedEntryCount } from "@/content/open-source";
import { getGithubStats } from "@/lib/github/stats";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/content/site";

export const metadata: Metadata = buildMetadata({
  title: "Open source",
  description:
    "A contribution ledger: merged pull requests grouped by project, with links to the actual changes in Kubescape, FluxCD, HAMi, Meshery, Zulip, go-git, ripgrep, nushell, uutils and pylint.",
  path: "/open-source",
});

export default async function OpenSourcePage() {
  const projects = getOpenSource();
  const stats = await getGithubStats();

  const figures = [
    { value: stats.mergedPrs, label: "Merged pull requests" },
    { value: stats.repositories, label: "Repositories" },
    { value: stats.kubescapePrs, label: "Merged into Kubescape" },
    { value: highlightedEntryCount, label: "Entries detailed below" },
  ];

  return (
    <Container>
      <PageHeader
        label="Open source"
        title="A contribution ledger"
        intro="Every entry below is a merged change in a repository I do not own. Where a pull-request number exists it is linked; the Kubescape set is described because the links are still being confirmed."
      />

      <dl className="grid grid-cols-2 gap-8 border-y border-line py-8 lg:grid-cols-4">
        {figures.map((figure) => (
          <div key={figure.label}>
            <dd className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,1.6rem+3vw,4rem)] leading-none">
              {figure.value}
            </dd>
            <dt className="type-label mt-3">{figure.label}</dt>
          </div>
        ))}
      </dl>

      <p className="type-mono mt-6 text-muted">
        {stats.source === "github"
          ? "Pull-request total verified against the GitHub API (refreshed daily)."
          : "Counts from a manually verified contribution log."}{" "}
        <a
          href={`https://github.com/${site.handle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-ink transition-colors hover:text-accent"
        >
          @{site.handle}
        </a>
      </p>

      <div className="mt-[var(--space-5)]">
        {projects.map((project) => (
          <section key={project.name} className="border-t border-line py-[var(--space-5)]">
            <header className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="type-h3">{project.name}</h2>
              <div className="flex items-center gap-3">
                {project.language && <Badge>{project.language}</Badge>}
                {project.repo && (
                  <a
                    href={project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="type-mono inline-flex items-center gap-1.5 text-muted transition-colors hover:text-accent"
                  >
                    Repository <ArrowUpRight aria-hidden className="size-3.5" strokeWidth={1.5} />
                  </a>
                )}
              </div>
            </header>
            <p className="measure mt-2 text-muted">{project.description}</p>

            <ul className="mt-6 flex flex-col">
              {project.entries.map((entry, index) => (
                <li
                  key={`${project.name}-${entry.number ?? index}`}
                  className="grid gap-1 border-t border-line py-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6"
                >
                  <span className="type-mono text-muted">{entry.number ? `#${entry.number}` : "—"}</span>
                  <span>
                    {entry.url ? (
                      <a
                        href={entry.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 transition-colors hover:text-accent"
                      >
                        {entry.title}
                        <ArrowUpRight aria-hidden className="size-3.5" strokeWidth={1.5} />
                      </a>
                    ) : (
                      entry.title
                    )}
                    <span className="mt-1 block text-sm text-muted">{entry.impact}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="type-mono border-t border-line py-6 text-muted">
        {openSourceStats.mergedPrs} merged pull requests across {openSourceStats.repositories} repositories in
        total.
      </p>
    </Container>
  );
}

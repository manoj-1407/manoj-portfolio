import { openSourceStats } from "@/content/open-source";

/**
 * Open-source headline numbers (§4.5 `/api/github/stats`, §3.10).
 *
 * The static, hand-verified figures from §12.2 are the source of truth. When a
 * read-only `GITHUB_TOKEN` and `GITHUB_USERNAME` are configured we additionally
 * verify the *total merged PR count* against GitHub's search API and use that
 * when it is at least as large. Everything else (repository count, Kubescape
 * count) stays static because those are curated, not derived.
 *
 * Results are cached for 24 hours (ISR); on any failure we silently fall back
 * to the static data so the page never depends on GitHub being up.
 */

const REVALIDATE_SECONDS = 60 * 60 * 24;

export type GithubStats = {
  mergedPrs: number;
  repositories: number;
  kubescapePrs: number;
  /** Where the PR count came from. */
  source: "static" | "github";
  updatedAt: string;
};

function staticStats(): GithubStats {
  return {
    mergedPrs: openSourceStats.mergedPrs,
    repositories: openSourceStats.repositories,
    kubescapePrs: openSourceStats.kubescapePrs,
    source: "static",
    // Fixed at build time to keep the value stable across renders.
    updatedAt: "2026-11-30",
  };
}

export async function getGithubStats(): Promise<GithubStats> {
  const token = process.env.GITHUB_TOKEN;
  const username = process.env.GITHUB_USERNAME;
  if (!token || !username) return staticStats();

  try {
    const response = await fetch(
      `https://api.github.com/search/issues?q=${encodeURIComponent(
        `author:${username}+type:pr+is:merged`,
      )}&per_page=1`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
        next: { revalidate: REVALIDATE_SECONDS },
      },
    );

    if (!response.ok) return staticStats();

    const payload = (await response.json()) as { total_count?: number };
    const live = typeof payload.total_count === "number" ? payload.total_count : 0;
    const base = staticStats();

    return {
      ...base,
      // Never report fewer than the verified static figure.
      mergedPrs: Math.max(base.mergedPrs, live),
      source: live >= base.mergedPrs ? "github" : "static",
      updatedAt: new Date().toISOString().slice(0, 10),
    };
  } catch {
    return staticStats();
  }
}

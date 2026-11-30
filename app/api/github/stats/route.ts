import { NextResponse } from "next/server";
import { getGithubStats } from "@/lib/github/stats";

/**
 * GET /api/github/stats (§4.5). Static, hand-verified figures by default;
 * verified against the GitHub API when a read-only token is configured.
 * Cached for 24 hours.
 */

export const revalidate = 86400;

export async function GET() {
  const stats = await getGithubStats();
  return NextResponse.json(stats, {
    headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600" },
  });
}

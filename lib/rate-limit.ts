import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/**
 * Rate limiting (§4.5): 5 requests per hour per key (an IP hash).
 *
 * Uses Upstash Redis when configured — the serverless-safe option — and falls
 * back to an in-process sliding window otherwise. The in-memory fallback is
 * best-effort: it is per-instance and resets on cold start, which is acceptable
 * for local development and single-instance previews but not a substitute for
 * Upstash in production. See docs/DECISIONS.md.
 */

const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS = 5;

export type RateLimitResult = {
  success: boolean;
  remaining: number;
  /** Epoch milliseconds at which the window resets. */
  reset: number;
};

let upstash: Ratelimit | null = null;

if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  upstash = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(MAX_REQUESTS, "1 h"),
    prefix: "manoj-portfolio:contact",
    analytics: false,
  });
}

/** Which backend is active — useful for the health endpoint and tests. */
export const rateLimitBackend: "upstash" | "memory" = upstash ? "upstash" : "memory";

const memoryStore = new Map<string, number[]>();

export async function rateLimit(key: string): Promise<RateLimitResult> {
  if (upstash) {
    const { success, remaining, reset } = await upstash.limit(key);
    return { success, remaining, reset };
  }

  const now = Date.now();
  const hits = (memoryStore.get(key) ?? []).filter((timestamp) => now - timestamp < WINDOW_MS);
  const success = hits.length < MAX_REQUESTS;
  if (success) hits.push(now);
  memoryStore.set(key, hits);

  const oldest = hits.length ? Math.min(...hits) : now;
  return {
    success,
    remaining: Math.max(0, MAX_REQUESTS - hits.length),
    reset: oldest + WINDOW_MS,
  };
}

/** Test-only helper: clears the in-memory window between test cases. */
export function resetRateLimitStore(): void {
  memoryStore.clear();
}

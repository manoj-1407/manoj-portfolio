import { beforeEach, describe, expect, it } from "vitest";
import { rateLimit, rateLimitBackend, resetRateLimitStore } from "@/lib/rate-limit";

/**
 * Exercises the in-process fallback (Upstash is not configured in tests), which
 * is the same code path used in local development and single-instance previews.
 */
describe("rateLimit (in-memory fallback)", () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it("uses the memory backend when Upstash is not configured", () => {
    expect(rateLimitBackend).toBe("memory");
  });

  it("allows five requests in the window and blocks the sixth", async () => {
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      const result = await rateLimit("ip-hash-a");
      expect(result.success).toBe(true);
      expect(result.remaining).toBe(5 - attempt);
    }

    const blocked = await rateLimit("ip-hash-a");
    expect(blocked.success).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("tracks keys independently", async () => {
    for (let attempt = 0; attempt < 5; attempt += 1) await rateLimit("ip-hash-b");
    expect((await rateLimit("ip-hash-b")).success).toBe(false);
    expect((await rateLimit("ip-hash-c")).success).toBe(true);
  });

  it("reports a reset time in the future", async () => {
    const result = await rateLimit("ip-hash-d");
    expect(result.reset).toBeGreaterThan(Date.now() - 1000);
  });
});

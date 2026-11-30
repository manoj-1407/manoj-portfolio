import { createHash } from "node:crypto";

/**
 * Hashes a client IP with a rotating salt before it is ever stored (§4.5:
 * "hashed IPs, never raw IP"). Returns null when no salt is configured, so that
 * the column stays empty rather than holding an unsalted hash.
 */
export function hashIp(ip: string | null | undefined, salt = process.env.IP_HASH_SALT): string | null {
  if (!ip || !salt) return null;
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

/** Best-effort client IP extraction behind Vercel/proxy headers. */
export function clientIp(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? null;
  return headers.get("x-real-ip") ?? null;
}

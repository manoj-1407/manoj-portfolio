import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { rateLimitBackend } from "@/lib/rate-limit";

/**
 * GET /api/health (§4.5). Used by the uptime monitor (§7). Reports the app and
 * the database separately so a missing database is distinguishable from a
 * broken one.
 */

export const runtime = "nodejs";

export async function GET() {
  const checks: Record<string, string> = {
    app: "ok",
    database: "not-configured",
    email: process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL ? "configured" : "not-configured",
    rateLimit: rateLimitBackend,
  };

  const requireProductionServices =
    process.env.NODE_ENV === "production" && process.env.CONTACT_TEST_MODE !== "true";
  let healthy =
    !requireProductionServices ||
    (Boolean(process.env.DATABASE_URL) &&
      Boolean(process.env.RESEND_API_KEY) &&
      Boolean(process.env.CONTACT_TO_EMAIL) &&
      rateLimitBackend === "upstash");
  let db: ReturnType<typeof getDb> = null;
  try {
    db = getDb();
  } catch {
    console.error("[health] database client could not be initialized");
    checks.database = "error";
    healthy = false;
  }

  if (db) {
    try {
      await db.execute(sql`select 1`);
      checks.database = "ok";
    } catch (error) {
      console.error("[health] database check failed", error instanceof Error ? error.name : "unknown");
      checks.database = "error";
      healthy = false;
    }
  }

  if (requireProductionServices && !db) {
    healthy = false;
  }

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      checks,
      timestamp: new Date().toISOString(),
    },
    { status: healthy ? 200 : 503 },
  );
}

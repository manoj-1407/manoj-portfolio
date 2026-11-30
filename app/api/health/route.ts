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
    rateLimit: rateLimitBackend,
  };

  let healthy = true;
  const db = getDb();

  if (db) {
    try {
      await db.execute(sql`select 1`);
      checks.database = "ok";
    } catch (error) {
      console.error("[health] database check failed", error);
      checks.database = "error";
      healthy = false;
    }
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

import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";
import { contactMessages } from "@/lib/db/schema";
import { clientIp, hashIp } from "@/lib/hash";
import { rateLimit } from "@/lib/rate-limit";
import { sendContactNotification } from "@/lib/email/send";
import { contactSchema, fieldErrors } from "@/lib/validators/contact";

/**
 * POST /api/contact (§4.5). Zod validate → honeypot → rate limit 5/hour/IP →
 * persist → notify by email. Returns 201 / 400 / 429 / 500 with the shared
 * error shape `{ error: { code, message, fields? } }`.
 */

export const runtime = "nodejs";

function fail(code: string, message: string, status: number, fields?: Record<string, string>) {
  return NextResponse.json({ error: { code, message, ...(fields ? { fields } : {}) } }, { status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("INVALID_JSON", "The request body could not be read.", 400);
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    // The honeypot rejects silently as a validation error, which is all a bot
    // learns: nothing.
    return fail("VALIDATION_ERROR", "Please check the highlighted fields.", 400, fieldErrors(parsed.error));
  }
  const input = parsed.data;

  const ip = clientIp(request.headers);
  const ipHash = hashIp(ip);
  const limited = await rateLimit(ipHash ?? "anonymous");
  if (!limited.success) {
    return fail("RATE_LIMITED", "Too many messages from this connection. Please try again later.", 429);
  }

  const createdAt = new Date();
  const userAgent = request.headers.get("user-agent");

  const db = getDb();
  if (db) {
    try {
      await db.insert(contactMessages).values({
        name: input.name,
        email: input.email,
        projectType: input.projectType,
        budgetRange: input.budgetRange || null,
        message: input.message,
        ipHash,
        userAgent,
        status: "new",
      });
    } catch (error) {
      console.error("[contact] failed to persist message", error);
      return fail(
        "STORAGE_ERROR",
        "Your message could not be saved right now. Please email me directly.",
        500,
      );
    }
  } else {
    // Local development / preview without a database: log so the flow is
    // still observable, but do not pretend it was stored.
    console.info("[contact] DATABASE_URL unset — message not persisted:\n" + JSON.stringify(input, null, 2));
  }

  // Email is a convenience, not the system of record.
  const delivery = await sendContactNotification(input, { ipHash, userAgent, createdAt });
  if (!delivery.delivered) {
    console.warn(`[contact] notification not delivered: ${delivery.reason}`);
  }

  return NextResponse.json(
    { message: "Thank you — your message has been received. I reply within one business day." },
    { status: 201 },
  );
}

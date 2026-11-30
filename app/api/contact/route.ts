import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";
import { contactMessages } from "@/lib/db/schema";
import { clientIp, hashIp } from "@/lib/hash";
import { rateLimit, rateLimitBackend } from "@/lib/rate-limit";
import { sendContactNotification } from "@/lib/email/send";
import { contactSchema, fieldErrors } from "@/lib/validators/contact";

/**
 * POST /api/contact (§4.5). Zod validate → honeypot → rate limit 5/hour/IP →
 * persist → notify by email. Returns 201 / 400 / 429 / 500 with the shared
 * error shape `{ error: { code, message, fields? } }`.
 */

export const runtime = "nodejs";

const MAX_BODY_BYTES = 16 * 1024;

function fail(code: string, message: string, status: number, fields?: Record<string, string>) {
  return NextResponse.json({ error: { code, message, ...(fields ? { fields } : {}) } }, { status });
}

async function readJsonBody(
  request: Request,
): Promise<{ ok: true; value: unknown } | { ok: false; tooLarge: boolean }> {
  const reader = request.body?.getReader();
  if (!reader) return { ok: false, tooLarge: false };

  const chunks: Uint8Array[] = [];
  let size = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return { ok: false, tooLarge: true };
      }
      chunks.push(value);
    }

    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }

    return { ok: true, value: JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) };
  } catch {
    return { ok: false, tooLarge: false };
  } finally {
    reader.releaseLock();
  }
}

function hasSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function isHoneypotFilled(value: unknown): boolean {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const website = (value as Record<string, unknown>).website;
  return typeof website === "string" && website.length > 0;
}

export async function POST(request: Request) {
  const isProductionRequest =
    process.env.NODE_ENV === "production" && process.env.CONTACT_TEST_MODE !== "true";
  if (
    isProductionRequest &&
    (!process.env.DATABASE_URL ||
      rateLimitBackend !== "upstash" ||
      !process.env.RESEND_API_KEY ||
      !process.env.CONTACT_TO_EMAIL)
  ) {
    return fail("SERVICE_UNAVAILABLE", "The contact service is not configured yet.", 503);
  }

  if (!hasSameOrigin(request)) {
    return fail("ORIGIN_FORBIDDEN", "This request origin is not allowed.", 403);
  }

  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return fail("UNSUPPORTED_MEDIA_TYPE", "Send the form as JSON.", 415);
  }

  const body = await readJsonBody(request);
  if (!body.ok && body.tooLarge) {
    return fail("REQUEST_TOO_LARGE", "The request body is too large.", 413);
  }
  if (!body.ok) {
    return fail("INVALID_JSON", "The request body could not be read.", 400);
  }

  if (isHoneypotFilled(body.value)) {
    return NextResponse.json(
      { message: "Thank you — your message has been received. I reply within one business day." },
      { status: 201 },
    );
  }

  const parsed = contactSchema.safeParse(body.value);
  if (!parsed.success) {
    return fail("VALIDATION_ERROR", "Please check the highlighted fields.", 400, fieldErrors(parsed.error));
  }
  const input = parsed.data;

  const ip = clientIp(request.headers);
  const ipHash = hashIp(ip);
  let limited: Awaited<ReturnType<typeof rateLimit>>;
  try {
    limited = await rateLimit(ipHash ?? "anonymous");
  } catch {
    console.error("[contact] rate-limit service unavailable");
    return fail("SERVICE_UNAVAILABLE", "The contact service is temporarily unavailable.", 503);
  }
  if (!limited.success) {
    return fail("RATE_LIMITED", "Too many messages from this connection. Please try again later.", 429);
  }

  const createdAt = new Date();
  const userAgent = request.headers.get("user-agent");

  let db: ReturnType<typeof getDb>;
  try {
    db = getDb();
  } catch {
    console.error("[contact] database client could not be initialized");
    return fail("STORAGE_ERROR", "Your message could not be saved right now. Please try again later.", 503);
  }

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
      console.error("[contact] failed to persist message", error instanceof Error ? error.name : "unknown");
      return fail(
        "STORAGE_ERROR",
        "Your message could not be saved right now. Please email me directly.",
        500,
      );
    }
  } else {
    // Never put contact details in logs when a local database is not configured.
    console.info("[contact] DATABASE_URL unset — message not persisted");
  }

  // Email is a convenience, not the system of record.
  try {
    const delivery = await sendContactNotification(input, { ipHash, userAgent, createdAt });
    if (!delivery.delivered) {
      console.warn(`[contact] notification not delivered: ${delivery.reason}`);
    }
  } catch {
    // The message is already stored; don't turn a provider outage into a 500
    // that encourages the sender to submit a duplicate.
    console.error("[contact] notification provider failed");
  }

  return NextResponse.json(
    { message: "Thank you — your message has been received. I reply within one business day." },
    { status: 201 },
  );
}

import { Resend } from "resend";
import type { ContactInput } from "@/lib/validators/contact";

/**
 * Contact notification email (§4.5). Uses Resend when `RESEND_API_KEY` is set;
 * otherwise it logs the notification and reports `delivered: false`, so that the
 * contact form remains usable in local development without an account.
 *
 * The message is always persisted to the database first — email is a
 * convenience, not the system of record.
 */

export type SendResult = { delivered: true; id: string } | { delivered: false; reason: string };

export async function sendContactNotification(
  input: ContactInput,
  meta: { ipHash: string | null; userAgent: string | null; createdAt: Date },
): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL ?? "portfolio@resend.dev";

  if (!apiKey || !to) {
    console.info(
      "[contact] email not sent (RESEND_API_KEY / CONTACT_TO_EMAIL unset):\n" +
        JSON.stringify({ ...input, ...meta }, null, 2),
    );
    return { delivered: false, reason: "email-not-configured" };
  }

  const resend = new Resend(apiKey);

  const { data, error } = await resend.emails.send({
    from,
    to,
    replyTo: input.email,
    subject: `New enquiry — ${input.name} (${input.projectType})`,
    text: [
      `Name:         ${input.name}`,
      `Email:        ${input.email}`,
      `Project type: ${input.projectType}`,
      `Budget:       ${input.budgetRange || "not specified"}`,
      `Received:     ${meta.createdAt.toISOString()}`,
      "",
      input.message,
      "",
      "—",
      `ip hash: ${meta.ipHash ?? "n/a"}`,
      `ua: ${meta.userAgent ?? "n/a"}`,
    ].join("\n"),
  });

  if (error) {
    return { delivered: false, reason: error.message };
  }
  return { delivered: true, id: data?.id ?? "unknown" };
}

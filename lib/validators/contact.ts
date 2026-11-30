import { z } from "zod";

/**
 * The single contact-form schema, shared by the client form and the
 * `/api/contact` route handler (§4.2 "one schema").
 */

export const projectTypes = ["website", "backend", "bugfix", "automation", "research", "other"] as const;

export const projectTypeLabels: Record<(typeof projectTypes)[number], string> = {
  website: "Website / landing page",
  backend: "Backend / API",
  bugfix: "Bug hunt and fix",
  automation: "Automation",
  research: "Research / prototype",
  other: "Something else",
};

export const budgetRanges = ["under-1k", "1k-5k", "5k-15k", "15k-plus", "not-sure"] as const;

export const budgetRangeLabels: Record<(typeof budgetRanges)[number], string> = {
  "under-1k": "Under $1,000",
  "1k-5k": "$1,000 – $5,000",
  "5k-15k": "$5,000 – $15,000",
  "15k-plus": "$15,000+",
  "not-sure": "Not sure yet",
};

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please enter your name.")
    .max(120, "Please keep your name under 120 characters."),
  email: z
    .email("Please enter a valid email address.")
    .max(254, "Please use an email address under 255 characters."),
  projectType: z.enum(projectTypes, "Please choose a project type."),
  budgetRange: z.union([z.enum(budgetRanges), z.literal("")]).optional(),
  message: z
    .string()
    .trim()
    .min(10, "Please give a little more detail (at least 10 characters).")
    .max(4000, "Please keep your message under 4000 characters."),
  /**
   * Honeypot (§4.5). Real users never see or fill this field; bots that
   * auto-fill every input will, and the request is then rejected.
   */
  website: z.string().max(0, "Rejected.").optional().default(""),
});

export type ContactInput = z.infer<typeof contactSchema>;

/** Flattens Zod issues into a `{ field: message }` map for the error payload. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!(key in result)) result[key] = issue.message;
  }
  return result;
}

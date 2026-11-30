import { z } from "zod";
import { isSafeContentHref } from "@/lib/content/links";

/**
 * Zod schemas for every file-based content type. Invalid content must fail the
 * build with a clear error (PORTFOLIO_SPEC.md §8), so these are strict and are
 * parsed by the loaders in `lib/content`.
 */

export const projectStatus = z.enum(["live", "built", "in-progress", "archived", "private"]);
export const projectCategory = z.enum(["Backend", "Distributed", "Tooling", "Full-stack"]);
export const webUrlSchema = z
  .url()
  .refine((value) => /^https?:\/\//i.test(value), "URL must use HTTP or HTTPS.");

export const projectFrontmatterSchema = z.object({
  title: z.string().min(2).max(80),
  /** One-line summary used in index rows and cards. */
  summary: z.string().min(10).max(200),
  /** Longer abstract shown at the top of the case study. */
  abstract: z.string().min(20).max(600),
  stack: z.array(z.string().min(1)).min(1),
  role: z.string().min(2),
  year: z.number().int().min(2000).max(2100),
  status: projectStatus,
  category: z.array(projectCategory).min(1),
  featured: z.boolean().default(false),
  /** Ordering for the work index; lower sorts first. */
  order: z.number().int().default(100),
  links: z
    .object({
      repo: webUrlSchema.optional(),
      live: webUrlSchema.optional(),
    })
    .default({}),
  /** Optional cover image path under /public. */
  cover: z.string().optional(),
  /** Verifiable metrics only — never invented numbers (§0.5). */
  metrics: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1),
      }),
    )
    .default([]),
});

export const writingType = z.enum(["note", "post", "research", "hypothesis"]);
export const writingStatus = z.enum(["draft", "published"]);

export const writingFrontmatterSchema = z.object({
  title: z.string().min(2).max(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD"),
  type: writingType,
  status: writingStatus.default("published"),
  tags: z.array(z.string().min(1)).default([]),
  summary: z.string().min(10).max(300),
});

export const timelineEntrySchema = z.object({
  year: z.string().min(4),
  /** Optional month label, e.g. "Mar". Dates only where supplied (§12.2). */
  month: z.string().optional(),
  kind: z.enum(["education", "open-source", "project", "award"]),
  title: z.string().min(2),
  description: z.string().min(4),
  href: z.string().refine(isSafeContentHref, "Use a safe link target.").optional(),
});

export const openSourceEntrySchema = z.object({
  /**
   * PR or issue number, without the leading `#`. Optional because a handful of
   * contributions were recorded as descriptions only (see §12.4 — PR links to
   * be confirmed by Manoj). Entries without a number render without a link.
   */
  number: z.number().int().positive().optional(),
  title: z.string().min(3),
  impact: z.string().min(5),
  /** Direct link to the pull request. */
  url: webUrlSchema.optional(),
});

export const openSourceProjectSchema = z.object({
  name: z.string().min(1),
  /** Short description of the project, no marketing claims. */
  description: z.string().min(4),
  /** Repository URL used for the optional live status lookup. */
  repo: webUrlSchema.optional(),
  language: z.string().optional(),
  entries: z.array(openSourceEntrySchema).min(1),
});

export type ProjectFrontmatter = z.infer<typeof projectFrontmatterSchema>;
export type WritingFrontmatter = z.infer<typeof writingFrontmatterSchema>;
export type TimelineEntry = z.infer<typeof timelineEntrySchema>;
export type OpenSourceEntry = z.infer<typeof openSourceEntrySchema>;
export type OpenSourceProject = z.infer<typeof openSourceProjectSchema>;

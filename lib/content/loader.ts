import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { timeline as timelineData } from "@/content/timeline";
import { openSourceProjects as openSourceData } from "@/content/open-source";
import {
  openSourceProjectSchema,
  projectFrontmatterSchema,
  timelineEntrySchema,
  writingFrontmatterSchema,
  type OpenSourceProject,
  type ProjectFrontmatter,
  type TimelineEntry,
  type WritingFrontmatter,
} from "./schema";

/**
 * Reads the file-based content tree at build time and validates it with Zod.
 * A malformed file throws with the offending path so `next build` fails loudly
 * (PORTFOLIO_SPEC.md §8).
 */

const CONTENT_DIR = join(process.cwd(), "content");

export type MdxDocument<T> = {
  slug: string;
  frontmatter: T;
  /** Raw MDX body, compiled by next-mdx-remote at render time. */
  body: string;
  /** Estimated reading time in minutes (200 wpm). */
  readingMinutes: number;
};

function readingMinutes(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function parseOrThrow<T>(result: { success: true; data: T } | { success: false; error: unknown }, path: string): T {
  if (!result.success) {
    throw new Error(`Invalid content in ${path}:\n${JSON.stringify(result.error, null, 2)}`);
  }
  return result.data;
}

/**
 * `gray-matter` parses unquoted YAML timestamps (`date: 2025-03-01`) into JS
 * `Date` objects, while every frontmatter schema models dates as `YYYY-MM-DD`
 * strings (§8, §12). Normalise top-level values so both quoted and unquoted
 * dates validate identically.
 */
function normaliseFrontmatter(data: Record<string, unknown>): Record<string, unknown> {
  const output: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    output[key] = value instanceof Date ? value.toISOString().slice(0, 10) : value;
  }
  return output;
}

function readMdxDirectory<T>(dir: string, parse: (input: unknown, path: string) => T): MdxDocument<T>[] {
  let files: string[];
  try {
    files = readdirSync(dir).filter((file) => file.endsWith(".mdx"));
  } catch {
    return [];
  }

  return files.map((file) => {
    const slug = file.replace(/\.mdx$/, "");
    const fullPath = join(dir, file);
    const raw = readFileSync(fullPath, "utf8");
    const { data, content } = matter(raw);
    const frontmatter = parse(normaliseFrontmatter(data), fullPath);
    return { slug, frontmatter, body: content.trim(), readingMinutes: readingMinutes(content) };
  });
}

export function getProjects(): MdxDocument<ProjectFrontmatter>[] {
  const docs = readMdxDirectory(join(CONTENT_DIR, "projects"), (input, path) =>
    parseOrThrow(projectFrontmatterSchema.safeParse(input), path),
  );
  return docs.sort((a, b) => a.frontmatter.order - b.frontmatter.order);
}

export function getProject(slug: string): MdxDocument<ProjectFrontmatter> | undefined {
  return getProjects().find((doc) => doc.slug === slug);
}

export function getFeaturedProjects(limit = 3): MdxDocument<ProjectFrontmatter>[] {
  return getProjects()
    .filter((doc) => doc.frontmatter.featured)
    .slice(0, limit);
}

export function getPosts(options: { includeDrafts?: boolean } = {}): MdxDocument<WritingFrontmatter>[] {
  const docs = readMdxDirectory(join(CONTENT_DIR, "writing"), (input, path) =>
    parseOrThrow(writingFrontmatterSchema.safeParse(input), path),
  );
  return docs
    .filter((doc) => options.includeDrafts || doc.frontmatter.status === "published")
    .sort((a, b) => (a.frontmatter.date < b.frontmatter.date ? 1 : -1));
}

export function getPost(slug: string): MdxDocument<WritingFrontmatter> | undefined {
  return getPosts().find((doc) => doc.slug === slug);
}

export function getTimeline(): TimelineEntry[] {
  return timelineData.map((entry, index) => {
    const result = timelineEntrySchema.safeParse(entry);
    if (!result.success) {
      throw new Error(`Invalid timeline entry at index ${index}:\n${JSON.stringify(result.error, null, 2)}`);
    }
    return result.data;
  });
}

export function getOpenSource(): OpenSourceProject[] {
  return openSourceData.map((project, index) => {
    const result = openSourceProjectSchema.safeParse(project);
    if (!result.success) {
      throw new Error(`Invalid open-source project at index ${index}:\n${JSON.stringify(result.error, null, 2)}`);
    }
    return result.data;
  });
}

import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { getPost, getPosts, getProject, getProjects } from "@/lib/content/loader";

/**
 * Dynamic Open Graph images (§4.8). `buildMetadata` points every page at
 * `/og/<path>`, and this catch-all route renders a paper-toned card with the
 * page title. Uses only the bundled default font, so there is no network
 * dependency at build time.
 */

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PAGE_LABELS: Record<string, string> = {
  home: "Backend and distributed systems engineer",
  work: "Selected work",
  "open-source": "Open source",
  writing: "Writing",
  services: "Services",
  about: "About",
  resume: "Résumé",
  contact: "Contact",
  now: "Now",
};

const PAPER = "#F3EFE6";
const INK = "#15140F";
const MUTED = "#6B665A";
const ACCENT = "#C2410C";

function resolve(slug: string[]): { eyebrow: string; title: string } {
  const [first, second] = slug;

  if (first === "work" && second) {
    const project = getProject(second);
    if (project) return { eyebrow: "Case study", title: project.frontmatter.title };
  }
  if (first === "writing" && second) {
    const post = getPost(second);
    if (post) return { eyebrow: "Writing", title: post.frontmatter.title };
  }

  const key = first ?? "home";
  return { eyebrow: site.name, title: PAGE_LABELS[key] ?? site.positioning };
}

export function generateStaticParams() {
  const pages = Object.keys(PAGE_LABELS).map((key) => ({ slug: [key] }));
  const projects = getProjects().map((project) => ({ slug: ["work", project.slug] }));
  const posts = getPosts().map((post) => ({ slug: ["writing", post.slug] }));
  return [...pages, ...projects, ...posts];
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const { eyebrow, title } = resolve(slug);
  const titleSize = title.length > 64 ? 68 : title.length > 40 ? 84 : 104;

  return new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: PAPER,
        color: INK,
        padding: 72,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 24,
          letterSpacing: 3,
          textTransform: "uppercase",
          color: MUTED,
        }}
      >
        <span>{site.name}</span>
        <span>{site.handle}</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <span style={{ fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: ACCENT }}>
          {eyebrow}
        </span>
        <span style={{ fontSize: titleSize, lineHeight: 1.04, letterSpacing: -2 }}>{title}</span>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: MUTED }}>
        <span>30 merged PRs · 19 repositories · Kubescape, FluxCD, nushell</span>
        <span>{site.url.replace(/^https?:\/\//, "")}</span>
      </div>
    </div>,
    size,
  );
}

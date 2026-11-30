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
  home: "Curious student & aspiring software engineer",
  work: "Selected work",
  "open-source": "Open source",
  thoughts: "Thoughts",
  about: "About",
  resume: "Résumé",
  now: "Now",
};

const PAPER = "#F2EFE4";
const INK = "#17251F";
const MUTED = "#6B7A71";
const ACCENT = "#7C2531";
const ACCENT_2 = "#1D6B5C";

/** The brand seal, inlined so the card renders without a network fetch. */
const MARK_URI = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
    `<circle cx="32" cy="32" r="31" fill="${ACCENT}"/>` +
    `<circle cx="32" cy="32" r="23.5" fill="none" stroke="${ACCENT_2}" stroke-width="3.4"/>` +
    `<path d="M21 43V21.5l11 10.4 11-10.4V43" fill="none" stroke="${PAPER}" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `</svg>`,
).toString("base64")}`;

function resolve(slug: string[]): { eyebrow: string; title: string } {
  const [first, second] = slug;

  if (first === "work" && second) {
    const project = getProject(second);
    if (project) return { eyebrow: "Case study", title: project.frontmatter.title };
  }
  if (first === "thoughts" && second) {
    const post = getPost(second);
    if (post) return { eyebrow: "Thoughts", title: post.frontmatter.title };
  }

  const key = first ?? "home";
  return { eyebrow: site.name, title: PAGE_LABELS[key] ?? site.positioning };
}

export function generateStaticParams() {
  const pages = Object.keys(PAGE_LABELS).map((key) => ({ slug: [key] }));
  const projects = getProjects().map((project) => ({ slug: ["work", project.slug] }));
  const posts = getPosts().map((post) => ({ slug: ["thoughts", post.slug] }));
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
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MARK_URI} width={56} height={56} alt="" />
          <span>{site.name}</span>
        </div>
        <span>{site.handle}</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <span style={{ fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: ACCENT }}>
          {eyebrow}
        </span>
        <span style={{ fontSize: titleSize, lineHeight: 1.04, letterSpacing: -2 }}>{title}</span>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: MUTED }}>
        <span>31 merged PRs · 19 repositories · Kubescape, Flux, nushell</span>
        <span>{site.url.replace(/^https?:\/\//, "")}</span>
      </div>
    </div>,
    size,
  );
}

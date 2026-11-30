import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { getPost, getPosts, getProject, getProjects } from "@/lib/content/loader";

/**
 * Dynamic Open Graph images (§4.8). `buildMetadata` points every page at
 * `/og/<path>`, and this catch-all route renders a paper-toned card with the
 * page title. Uses only the bundled default font, so there is no network
 * dependency at build time.
 */

const size = { width: 1200, height: 630 };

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

/** The brand mark, inlined so the card renders without a network fetch. */
const MARK_URI = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">` +
    `<circle cx="32" cy="32" r="29.5" stroke="#bfbaa3" stroke-width="1.75"/>` +
    `<path d="M19 43.5V22.5L32 35.5L45 22.5V43.5" stroke="${INK}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M32 15.5L34.3 20.2L39 22.5L34.3 24.8L32 29.5L29.7 24.8L25 22.5L29.7 20.2Z" fill="${ACCENT}"/>` +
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

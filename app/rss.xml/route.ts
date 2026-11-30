import { site } from "@/content/site";
import { getPosts } from "@/lib/content/loader";

/**
 * /rss.xml (§2, §4.5). Hand-rolled rather than pulling in a feed library —
 * the shape is fixed and tiny, and one fewer dependency is one fewer thing to
 * maintain (§4.2 "dependency discipline").
 */

export const revalidate = 3600;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function absoluteUrl(path: string): string {
  const base = `${site.url.replace(/\/+$/, "")}/`;
  return escapeXml(new URL(path, base).toString());
}

export function GET() {
  const posts = getPosts();
  const newest = posts[0];
  const updated = newest ? new Date(newest.frontmatter.date) : new Date();

  const items = posts
    .map((post) => {
      const url = absoluteUrl(`/thoughts/${encodeURIComponent(post.slug)}`);
      return `    <item>
      <title>${escapeXml(post.frontmatter.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(post.frontmatter.date).toUTCString()}</pubDate>
      <description>${escapeXml(post.frontmatter.summary)}</description>
${post.frontmatter.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`).join("\n")}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.name)} — thoughts</title>
    <link>${absoluteUrl("/thoughts")}</link>
    <description>${escapeXml(site.proof)}</description>
    <language>en-gb</language>
    <lastBuildDate>${updated.toUTCString()}</lastBuildDate>
    <atom:link href="${absoluteUrl("/rss.xml")}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
    },
  });
}

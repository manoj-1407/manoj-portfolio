import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { getPosts } from "@/lib/content/loader";
import { buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils/format";
import { site } from "@/content/site";

export const metadata: Metadata = buildMetadata({
  title: "Writing",
  description:
    "Notes, posts, research and hypotheses on backend engineering, distributed systems and open-source work.",
  path: "/writing",
});

export default function WritingPage() {
  const posts = getPosts();

  return (
    <Container>
      <PageHeader
        label="Writing"
        title="Notes and research"
        intro="Short notes, longer posts, research write-ups and hypotheses I am still testing. Everything here is published from a git-tracked Markdown file."
      />

      {posts.length === 0 ? (
        <p className="border-t border-line py-[var(--space-5)] text-muted">Nothing published yet.</p>
      ) : (
        <ul className="border-b border-line">
          {posts.map((post) => (
            <li key={post.slug} className="border-t border-line">
              <Link href={`/writing/${post.slug}`} className="group block py-7">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="type-h3 transition-colors group-hover:text-accent">
                    {post.frontmatter.title}
                  </h2>
                  <time dateTime={post.frontmatter.date} className="type-mono text-muted">
                    {formatDate(post.frontmatter.date)}
                  </time>
                </div>
                <p className="measure mt-3 text-muted">{post.frontmatter.summary}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Badge tone="accent">{post.frontmatter.type}</Badge>
                  <span className="type-label">{post.readingMinutes} min read</span>
                  {post.frontmatter.tags.map((tag) => (
                    <span key={tag} className="type-label">
                      #{tag}
                    </span>
                  ))}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <p className="type-mono py-8 text-muted">
        Subscribe via{" "}
        <a href="/rss.xml" className="text-ink transition-colors hover:text-accent">
          RSS
        </a>{" "}
        · {site.name}
      </p>
    </Container>
  );
}

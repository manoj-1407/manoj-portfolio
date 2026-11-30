import Link from "next/link";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { getPosts } from "@/lib/content/loader";
import { formatDate } from "@/lib/utils/format";

/** Latest two pieces of writing (§3.10). */
export function LatestWriting() {
  const posts = getPosts().slice(0, 2);
  if (posts.length === 0) return null;

  return (
    <Section
      label="Writing"
      title="Notes and research"
      action={
        <Button href="/writing" variant="ghost">
          All writing →
        </Button>
      }
    >
      <ul className="border-b border-line">
        {posts.map((post) => (
          <li key={post.slug} className="border-t border-line">
            <Link href={`/writing/${post.slug}`} className="group block py-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="text-lg transition-colors group-hover:text-accent">
                  {post.frontmatter.title}
                </h3>
                <span className="type-mono text-muted">{formatDate(post.frontmatter.date)}</span>
              </div>
              <p className="measure mt-2 text-muted">{post.frontmatter.summary}</p>
              <p className="type-label mt-3">
                {post.frontmatter.type} · {post.readingMinutes} min read
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

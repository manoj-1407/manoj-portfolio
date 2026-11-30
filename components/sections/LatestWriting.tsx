import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getPosts } from "@/lib/content/loader";
import { formatDate } from "@/lib/utils/format";

/** Latest two pieces of writing. */
export function LatestWriting() {
  const posts = getPosts().slice(0, 2);
  if (posts.length === 0) return null;

  return (
    <Section
      label="Thoughts"
      title="Notes & ideas"
      action={
        <Button href="/thoughts" variant="ghost">
          All thoughts →
        </Button>
      }
    >
      <ul className="border-b border-line">
        {posts.map((post) => (
          <li key={post.slug} className="border-t border-line">
            <Link
              href={`/thoughts/${post.slug}`}
              className="group -mx-3 block rounded-2xl px-3 py-6 transition-colors hover:bg-surface/65"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="flex items-center gap-2 text-lg font-medium transition-colors group-hover:text-accent sm:text-xl">
                  <span>{post.frontmatter.title}</span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 shrink-0 text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                    strokeWidth={1.5}
                  />
                </h3>
                <span className="type-mono text-xs text-muted">{formatDate(post.frontmatter.date)}</span>
              </div>
              <p className="measure mt-2 text-sm leading-relaxed text-muted sm:text-base">
                {post.frontmatter.summary}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Badge>{post.frontmatter.type}</Badge>
                <span className="type-label">{post.readingMinutes} min read</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Mdx } from "@/components/content/Mdx";
import { Toc, extractToc } from "@/components/writing/Toc";
import { getPost, getPosts } from "@/lib/content/loader";
import { articleJsonLd, buildMetadata, serializeJsonLd } from "@/lib/seo";
import { formatDate } from "@/lib/utils/format";
import { site } from "@/content/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getPosts().map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const doc = getPost(slug);
  if (!doc) {
    return buildMetadata({
      title: "Post not found",
      description: "This post does not exist.",
      path: `/writing/${slug}`,
    });
  }
  return buildMetadata({
    title: doc.frontmatter.title,
    description: doc.frontmatter.summary,
    path: `/writing/${slug}`,
    type: "article",
    publishedTime: doc.frontmatter.date,
    tags: doc.frontmatter.tags,
  });
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const doc = getPost(slug);
  if (!doc) notFound();

  const { frontmatter, body, readingMinutes } = doc;
  const toc = extractToc(body);

  return (
    <Container>
      <article>
        <header className="py-[var(--space-6)]">
          <p className="type-label mb-4">
            {frontmatter.type} · <time dateTime={frontmatter.date}>{formatDate(frontmatter.date)}</time> ·{" "}
            {readingMinutes} min read
          </p>
          <h1 className="type-display max-w-[26ch]">{frontmatter.title}</h1>
          <p className="measure mt-6 text-lg text-muted">{frontmatter.summary}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {frontmatter.tags.map((tag) => (
              <Badge key={tag}>#{tag}</Badge>
            ))}
          </div>
        </header>

        {toc.length > 2 && (
          <div className="border-y border-line py-6 lg:hidden">
            <Toc items={toc} />
          </div>
        )}

        <div className="grid gap-12 border-t border-line py-[var(--space-6)] lg:grid-cols-[minmax(0,1fr)_16rem]">
          <div className="prose-editorial">
            <Mdx source={body} />
          </div>
          {toc.length > 2 && (
            <aside className="hidden lg:block">
              <div className="sticky top-24">
                <Toc items={toc} />
              </div>
            </aside>
          )}
        </div>
      </article>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            articleJsonLd({
              title: frontmatter.title,
              description: frontmatter.summary,
              path: `/writing/${slug}`,
              publishedTime: frontmatter.date,
              tags: frontmatter.tags,
            }),
          ),
        }}
      />

      <div className="flex flex-wrap items-center gap-4 border-t border-line py-[var(--space-5)]">
        <Button href="/writing" variant="ghost">
          ← All writing
        </Button>
        <Button href="/contact" variant="primary">
          Start a project
        </Button>
      </div>

      <p className="type-mono pb-8 text-muted">
        Written by {site.name} · {site.positioning}
      </p>
    </Container>
  );
}

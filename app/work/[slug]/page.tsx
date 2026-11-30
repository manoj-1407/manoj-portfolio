import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Mdx } from "@/components/content/Mdx";
import { getProject, getProjects } from "@/lib/content/loader";
import type { ProjectFrontmatter } from "@/lib/content/schema";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

const STATUS_LABEL: Record<ProjectFrontmatter["status"], string> = {
  live: "Live",
  built: "Built",
  "in-progress": "In progress",
  archived: "Archived",
  private: "Private",
};

export function generateStaticParams() {
  return getProjects().map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const doc = getProject(slug);
  if (!doc) {
    return buildMetadata({
      title: "Project not found",
      description: "This case study does not exist.",
      path: `/work/${slug}`,
    });
  }
  return buildMetadata({
    title: doc.frontmatter.title,
    description: doc.frontmatter.summary,
    path: `/work/${slug}`,
    type: "article",
  });
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const doc = getProject(slug);
  if (!doc) notFound();

  const { frontmatter, body } = doc;
  const { repo, live } = frontmatter.links;

  return (
    <Container>
      <PageHeader
        label={`Case study · ${frontmatter.year}`}
        title={frontmatter.title}
        intro={frontmatter.abstract}
        action={
          <Button href="/work" variant="ghost">
            ← All work
          </Button>
        }
      />

      <div className="grid gap-8 border-y border-line py-8 md:grid-cols-[2fr_1fr]">
        <dl className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3">
          <div>
            <dt className="type-label">Role</dt>
            <dd className="mt-1">{frontmatter.role}</dd>
          </div>
          <div>
            <dt className="type-label">Status</dt>
            <dd className="mt-1">{STATUS_LABEL[frontmatter.status]}</dd>
          </div>
          <div>
            <dt className="type-label">Year</dt>
            <dd className="mt-1">{frontmatter.year}</dd>
          </div>
          <div className="col-span-2 sm:col-span-3">
            <dt className="type-label">Stack</dt>
            <dd className="mt-2 flex flex-wrap gap-2">
              {frontmatter.stack.map((item) => (
                <Badge key={item}>{item}</Badge>
              ))}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col gap-6">
          {frontmatter.metrics.length > 0 && (
            <dl className="grid grid-cols-2 gap-4">
              {frontmatter.metrics.map((metric) => (
                <div key={metric.label}>
                  <dd className="font-[family-name:var(--font-display)] text-3xl leading-none">
                    {metric.value}
                  </dd>
                  <dt className="type-label mt-2">{metric.label}</dt>
                </div>
              ))}
            </dl>
          )}

          {(repo || live) && (
            <div>
              <p className="type-label mb-3">Links</p>
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {repo && (
                  <li>
                    <a
                      href={repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="type-mono inline-flex items-center gap-1.5 text-muted transition-colors hover:text-accent"
                    >
                      Repository <ArrowUpRight aria-hidden className="size-3.5" strokeWidth={1.5} />
                    </a>
                  </li>
                )}
                {live && (
                  <li>
                    <a
                      href={live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="type-mono inline-flex items-center gap-1.5 text-muted transition-colors hover:text-accent"
                    >
                      Live site <ArrowUpRight aria-hidden className="size-3.5" strokeWidth={1.5} />
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>

      <article className="prose-editorial py-[var(--space-6)]">
        <Mdx source={body} />
      </article>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line py-[var(--space-5)]">
        <div className="flex flex-wrap gap-3">
          {live && (
            <Button href={live} variant="primary" external>
              Open the live site ↗
            </Button>
          )}
          {repo && (
            <Button href={repo} external>
              View the code ↗
            </Button>
          )}
          <Button href="/work" variant="ghost">
            ← All work
          </Button>
        </div>
        <p className="type-mono text-muted">Happy to talk through any of this.</p>
      </div>
    </Container>
  );
}

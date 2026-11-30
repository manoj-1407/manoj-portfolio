import Link from "next/link";
import type { AnchorHTMLAttributes, ComponentProps, ReactNode } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import rehypePrettyCode, { type Options as PrettyCodeOptions } from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { isSafeContentHref } from "@/lib/content/links";

/**
 * Renders an MDX body as a server component (§4.2: MDX via next-mdx-remote with
 * Zod-validated frontmatter). Code blocks are highlighted by Shiki through
 * rehype-pretty-code; heading anchors come from rehype-slug.
 */

const prettyCodeOptions: PrettyCodeOptions = {
  // Dual theme — the visible one is selected in CSS by the `.dark` class.
  theme: { light: "vitesse-light", dark: "vitesse-dark" },
  keepBackground: false,
};

function MdxAnchor({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { children?: ReactNode }) {
  if (typeof href === "string" && !isSafeContentHref(href)) {
    return <>{children}</>;
  }

  const isExternal = typeof href === "string" && (/^https?:\/\//i.test(href) || href.startsWith("//"));
  if (isExternal) {
    return (
      <a href={href} {...props} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }

  if (typeof href === "string" && /^(mailto|tel):/i.test(href)) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href ?? "#"} {...props}>
      {children}
    </Link>
  );
}

function MdxPre({ children, ...props }: ComponentProps<"pre">) {
  /**
   * Code blocks scroll horizontally. rehype-pretty-code marks highlighted
   * blocks focusable, but fences without a language arrive as a bare `<pre>`.
   * A keyboard user cannot reach the overflow without a tabindex (§1.4 AA).
   */
  return (
    <pre tabIndex={0} {...props}>
      {children}
    </pre>
  );
}

export function Mdx({ source }: { source: string }) {
  return (
    <MDXRemote
      source={source}
      components={{ a: MdxAnchor, pre: MdxPre }}
      options={{
        mdxOptions: {
          remarkPlugins: [remarkGfm],
          rehypePlugins: [rehypeSlug, [rehypePrettyCode, prettyCodeOptions]],
        },
      }}
    />
  );
}

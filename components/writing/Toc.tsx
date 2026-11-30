import GithubSlugger from "github-slugger";

/**
 * Table of contents for a post. Heading ids are produced with the same
 * `github-slugger` algorithm that `rehype-slug` uses when it renders the MDX,
 * so the anchors always resolve.
 */

export type TocItem = {
  depth: 2 | 3;
  text: string;
  id: string;
};

export function extractToc(body: string): TocItem[] {
  const slugger = new GithubSlugger();
  const items: TocItem[] = [];
  let inFence = false;

  for (const line of body.split("\n")) {
    if (line.trimStart().startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!match) continue;

    const depth = match[1].length as 2 | 3;
    // Strip inline markdown so the text matches the rendered heading.
    const text = match[2]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[`*_]/g, "")
      .trim();

    items.push({ depth, text, id: slugger.slug(text) });
  }

  return items;
}

export function Toc({ items }: { items: TocItem[] }) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="On this page" className="type-mono">
      <p className="type-label mb-3">On this page</p>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.id} className={item.depth === 3 ? "pl-4" : ""}>
            <a
              href={`#${item.id}`}
              className="inline-block py-1 text-muted transition-colors hover:text-accent"
              style={{ minHeight: "26px", lineHeight: "26px" }}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

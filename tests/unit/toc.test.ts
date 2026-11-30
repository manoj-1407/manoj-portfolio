import { describe, expect, it } from "vitest";
import { extractToc } from "@/components/writing/Toc";

describe("extractToc", () => {
  it("collects level 2 and 3 headings with rehype-slug-compatible ids", () => {
    const toc = extractToc("## Summary\n\ntext\n\n### Key decisions\n\nmore\n\n## Results\n");
    expect(toc).toEqual([
      { depth: 2, text: "Summary", id: "summary" },
      { depth: 3, text: "Key decisions", id: "key-decisions" },
      { depth: 2, text: "Results", id: "results" },
    ]);
  });

  it("ignores headings inside fenced code blocks", () => {
    const toc = extractToc("## Real\n\n```bash\n## Not a heading\necho hi\n```\n");
    expect(toc.map((item) => item.text)).toEqual(["Real"]);
  });

  it("strips inline markdown from heading text", () => {
    const toc = extractToc("## Use `SELECT ... FOR UPDATE`\n");
    expect(toc[0].text).toBe("Use SELECT ... FOR UPDATE");
    expect(toc[0].id).toBe("use-select--for-update");
  });

  it("de-duplicates repeated headings the way github-slugger does", () => {
    const toc = extractToc("## Notes\n\n## Notes\n");
    expect(toc.map((item) => item.id)).toEqual(["notes", "notes-1"]);
  });

  it("returns nothing for a body without headings", () => {
    expect(extractToc("Just a paragraph.")).toEqual([]);
  });
});

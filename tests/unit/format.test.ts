import { describe, expect, it } from "vitest";
import { formatDate, isoDate, pluralise, titleCase } from "@/lib/utils/format";

describe("formatDate", () => {
  it("formats an ISO date as 'D Mon YYYY'", () => {
    expect(formatDate("2026-01-18")).toBe("18 Jan 2026");
    expect(formatDate("2026-11-30")).toBe("30 Nov 2026");
  });

  it("returns the input unchanged when it cannot be parsed", () => {
    expect(formatDate("not-a-date")).toBe("not-a-date");
  });
});

describe("isoDate", () => {
  it("passes the value through for <time datetime>", () => {
    expect(isoDate("2026-04-11")).toBe("2026-04-11");
  });
});

describe("titleCase", () => {
  it("title-cases kebab and snake labels", () => {
    expect(titleCase("in-progress")).toBe("In Progress");
    expect(titleCase("open_source")).toBe("Open Source");
  });
});

describe("pluralise", () => {
  it("selects the singular for one", () => {
    expect(pluralise(1, "project")).toBe("project");
  });

  it("selects the default plural otherwise", () => {
    expect(pluralise(0, "project")).toBe("projects");
    expect(pluralise(3, "project")).toBe("projects");
  });

  it("honours an explicit irregular plural", () => {
    expect(pluralise(2, "entry", "entries")).toBe("entries");
  });
});

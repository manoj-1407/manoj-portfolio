import { describe, expect, it } from "vitest";
import { serializeJsonLd } from "@/lib/seo";

describe("serializeJsonLd", () => {
  it("escapes script-sensitive characters without changing parsed data", () => {
    const value = { headline: "</script><script>alert(1)</script>", separator: "\u2028" };
    const serialized = serializeJsonLd(value);

    expect(serialized).not.toContain("<");
    expect(serialized).not.toContain(">");
    expect(JSON.parse(serialized)).toEqual(value);
  });

  it("rejects values that JSON cannot serialize", () => {
    expect(() => serializeJsonLd(undefined)).toThrow("must be serializable");
  });
});

import { describe, expect, it } from "vitest";
import { isSafeContentHref } from "@/lib/content/links";
import { webUrlSchema } from "@/lib/content/schema";

describe("isSafeContentHref", () => {
  it("allows relative links and safe web/contact protocols", () => {
    for (const href of [
      "/work",
      "#architecture",
      "../notes",
      "https://example.com",
      "mailto:a@example.com",
      "tel:+123",
    ]) {
      expect(isSafeContentHref(href)).toBe(true);
    }
  });

  it("rejects executable and data protocols", () => {
    for (const href of [
      "javascript:alert(1)",
      "java\nscript:alert(1)",
      "data:text/html,hello",
      "vbscript:msgbox(1)",
    ]) {
      expect(isSafeContentHref(href)).toBe(false);
    }
  });

  it("accepts only HTTP(S) for absolute content URLs", () => {
    expect(webUrlSchema.safeParse("https://example.com/repository").success).toBe(true);
    expect(webUrlSchema.safeParse("javascript:alert(1)").success).toBe(false);
  });
});

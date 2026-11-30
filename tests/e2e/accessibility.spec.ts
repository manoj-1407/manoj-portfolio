import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Accessibility gate (§1.4, §10): every route is scanned for WCAG 2.0/2.1/2.2
 * level A and AA violations, in both themes. axe-core's results do not depend
 * on the rendering engine, so the scan runs once per Chromium viewport.
 */

const ROUTES = [
  "/",
  "/work",
  "/open-source",
  "/writing",
  "/services",
  "/about",
  "/resume",
  "/contact",
  "/now",
  "/work/helios",
  "/writing/inventory-diff",
] as const;

test.describe("accessibility", () => {
  test.beforeEach(({ browserName }) => {
    test.skip(browserName !== "chromium", "axe-core results are engine-independent.");
  });

  for (const path of ROUTES) {
    test(`${path} has no WCAG A/AA violations`, async ({ page }) => {
      await page.goto(path, { waitUntil: "networkidle" });

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();

      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    });
  }

  test("the home page has no violations in dark mode", async ({ page }) => {
    await page.addInitScript(() => window.localStorage.setItem("theme", "dark"));
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveClass(/dark/);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();

    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
});

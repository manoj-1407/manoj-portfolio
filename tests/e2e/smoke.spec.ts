import { expect, test } from "@playwright/test";

/**
 * Route coverage (§10). Every published route must return a document with
 * exactly one visible <h1> and the site's own <title> — the cheapest possible
 * guard against a page that builds but renders nothing.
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

test.describe("routes render", () => {
  for (const path of ROUTES) {
    test(`${path} has one visible h1 and the site title`, async ({ page }) => {
      const response = await page.goto(path);

      expect(response, `no response for ${path}`).not.toBeNull();
      expect(response?.status(), `${path} should not error`).toBeLessThan(400);

      const headings = page.getByRole("heading", { level: 1 });
      await expect(headings).toHaveCount(1);
      await expect(headings).toBeVisible();

      await expect(page).toHaveTitle(/G\. Manoj Kumar/);
    });
  }

  test("an unknown route renders the 404 page", async ({ page }) => {
    const response = await page.goto("/definitely-not-a-real-page");

    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("This page is not here");
  });
});

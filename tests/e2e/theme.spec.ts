import { expect, test } from "@playwright/test";

/**
 * Theme controller (§2, §3.3). The toggle cycles light → dark → system, stamps
 * the resolved theme on <html> and persists the choice in localStorage — with
 * no flash on reload, because /theme-init.js applies it before first paint.
 */

test.use({ colorScheme: "light" });

test("the theme cycles and survives a reload", async ({ page }) => {
  await page.goto("/");

  const html = page.locator("html");
  const toggle = page.getByRole("button", { name: /switch to/i });

  // Default: no stored choice, so the OS preference ("system") wins → light.
  await expect(html).toHaveClass(/light/);
  await expect(toggle).toHaveAttribute("aria-label", /^System theme/);

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-label", /^Light theme/);
  await expect(html).toHaveClass(/light/);

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-label", /^Dark theme/);
  await expect(html).toHaveClass(/dark/);

  await page.reload();

  await expect(toggle).toHaveAttribute("aria-label", /^Dark theme/);
  await expect(html).toHaveClass(/dark/);
  expect(await page.evaluate(() => window.localStorage.getItem("theme"))).toBe("dark");
});

test("a stored dark preference is applied before the page settles", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("theme", "dark"));
  await page.goto("/");

  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.getByRole("button", { name: /^Dark theme/ })).toBeVisible();
});

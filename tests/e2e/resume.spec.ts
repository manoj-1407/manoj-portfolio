import { expect, test } from "@playwright/test";

/**
 * Résumé (§3.10). The download affordance is the browser's own "Save as PDF",
 * so the test asserts that the button calls window.print() rather than trusting
 * a stale file to exist.
 */

test("the résumé renders and its download button prints the page", async ({ page }) => {
  await page.addInitScript(() => {
    const scope = window as unknown as { __printed?: boolean };
    scope.__printed = false;
    window.print = () => {
      scope.__printed = true;
    };
  });

  await page.goto("/resume");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("G. Manoj Kumar");
  await expect(page.getByText("Geethanjali College of Engineering and Technology")).toBeVisible();

  const download = page.getByRole("button", { name: "Download as PDF" });
  await expect(download).toBeVisible();
  await download.click();

  const printed = await page.evaluate(
    () => (window as unknown as { __printed?: boolean }).__printed ?? false,
  );
  expect(printed).toBe(true);
});

import { expect, test } from "@playwright/test";

/**
 * Résumé (§3.10). The page previews the PDF inline and offers a real download,
 * so the test asserts that the download affordance points at the PDF file.
 */

test("the résumé renders and offers a downloadable PDF", async ({ page }) => {
  await page.goto("/resume");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("G. Manoj Kumar");
  await expect(page.locator("#main").getByText("Geethanjali College of Engineering and Technology")).toBeVisible();

  const download = page.getByRole("link", { name: "Download PDF" });
  await expect(download).toBeVisible();
  await expect(download).toHaveAttribute("href", "/G_Manoj_resume.pdf");
  await expect(download).toHaveAttribute("download");
});

import { expect, test } from "@playwright/test";

/**
 * Command palette (§2). Opens from the keyboard shortcut and from the header
 * trigger, filters as you type, navigates on Enter and closes on Escape.
 */

test("Ctrl+K opens the palette, filters, and navigates on Enter", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");

  const dialog = page.getByRole("dialog", { name: "Command palette" });
  await expect(dialog).toBeVisible();

  const search = dialog.getByRole("textbox", { name: "Search" });
  await expect(search).toBeFocused();

  await search.fill("inventory");
  await expect(dialog.getByRole("option", { name: /Rewriting inventory\.Diff/ })).toBeVisible();

  await search.press("Enter");

  await expect(page).toHaveURL(/\/writing\/inventory-diff$/);
  await expect(dialog).toBeHidden();
});

test("Escape closes the palette", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");

  const dialog = page.getByRole("dialog", { name: "Command palette" });
  await expect(dialog).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("the header trigger opens the palette", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  await page.getByRole("button", { name: "Search Ctrl K" }).click();
  await expect(page.getByRole("dialog", { name: "Command palette" })).toBeVisible();
});

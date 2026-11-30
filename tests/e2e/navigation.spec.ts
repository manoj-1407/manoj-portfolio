import { expect, test } from "@playwright/test";

/**
 * Navigation (§2). The breakpoint decides which control exists — the desktop
 * link row from 768px up, the drawer below it — so each test pins the viewport
 * instead of depending on the project's device.
 */

const NAV = [
  { label: "Work", path: "/work" },
  { label: "Open Source", path: "/open-source" },
  { label: "Thoughts", path: "/thoughts" },
  { label: "About", path: "/about" },
  { label: "Resume", path: "/resume" },
] as const;

test("the desktop nav reaches every primary route and marks the current one", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  const nav = page.getByRole("navigation", { name: "Primary" });

  for (const item of NAV) {
    const link = nav.getByRole("link", { name: item.label, exact: true });
    await link.click();

    await expect(page).toHaveURL(new RegExp(`${item.path}$`));
    await expect(link).toHaveAttribute("aria-current", "page");
  }
});

test("the mobile drawer opens, navigates and closes itself", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  // The drawer is closed by default (aria-hidden="true", CSS visibility:hidden)
  const drawer = page.locator("#mobile-nav");
  await expect(drawer).toHaveAttribute("aria-hidden", "true");
  await expect(drawer).not.toHaveAttribute("data-open", "true");

  await page.getByRole("button", { name: "Open menu" }).click();

  // After open: aria-hidden removed, data-open="true"
  await expect(drawer).toHaveAttribute("data-open", "true");
  await expect(drawer).toHaveAttribute("aria-hidden", "false");

  // Navigate via a link in the drawer
  const thoughtsLink = drawer.getByRole("link", { name: "Thoughts" });
  await expect(thoughtsLink).toBeVisible();
  await thoughtsLink.click();
  await expect(page).toHaveURL(/\/thoughts$/);

  // Drawer should be closed again
  await expect(drawer).toHaveAttribute("aria-hidden", "true");
  await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
});

test("the skip link is the first stop for the keyboard", async ({ page, browserName }) => {
  /**
   * Safari/WebKit does not move focus to links with Tab unless the user turns on
   * "Press Tab to highlight each item on a webpage", so the first Tab stop is not
   * observable there. The skip link is unchanged and still reachable — the
   * assertion is only meaningful where Tab visits links (Chromium, Firefox).
   */
  test.skip(browserName === "webkit", "WebKit does not Tab to links by default");

  await page.goto("/");
  await page.keyboard.press("Tab");

  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
});

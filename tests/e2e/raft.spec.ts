import { expect, test } from "@playwright/test";

/**
 * Signature Raft visual (§3.6). Driven entirely by explicit controls, so the
 * behaviour is identical on touch: killing the leader starts an election, a new
 * leader is chosen from the surviving nodes, and the term increments.
 */

test("killing the leader triggers an election and a new term", async ({ page }) => {
  await page.goto("/");

  const diagram = page.getByRole("img", { name: /five-node Raft cluster/i });
  await expect(diagram).toBeVisible();

  const status = page.locator('figure figcaption p[aria-live="polite"]');
  await expect(status).toContainText("Term 1");
  await expect(status).toContainText("Leader is node N1");
  await expect(status).toContainText("5 of 5 nodes online");

  await page.getByRole("button", { name: "Kill the leader" }).click();
  await expect(status).toContainText("Election in progress");
  await expect(status).toContainText("Leader is node N2", { timeout: 5_000 });
  await expect(status).toContainText("Term 2");
  await expect(status).toContainText("4 of 5 nodes online");

  await page.getByRole("button", { name: "Reset cluster" }).click();
  await expect(status).toContainText("Leader is node N1");
  await expect(status).toContainText("5 of 5 nodes online");
});

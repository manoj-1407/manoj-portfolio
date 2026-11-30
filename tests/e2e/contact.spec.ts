import { expect, test } from "@playwright/test";

/**
 * Contact form (§3.10, §4.5). Client-side validation errors, the honeypot and
 * the rate limiter all surface through the same `{ error: { code, message } }`
 * shape. Each test sends its own `x-forwarded-for` so that the shared per-IP
 * hourly limit is never exhausted by a test running in parallel — the server
 * hashes this header (see `IP_HASH_SALT` in playwright.config.ts).
 */

const VALID = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  projectType: "backend",
  budgetRange: "1k-5k",
  message: "We need a small event-driven service with a Kafka consumer and a Postgres store.",
  website: "",
};

test("an empty submit shows inline field errors", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send message" }).click();

  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
  await expect(page.getByText("Please choose a project type.")).toBeVisible();
});

test("an invalid email is rejected", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Your name").fill(VALID.name);
  await page.getByLabel("Email").fill("not-an-email");
  await page.getByLabel("Project type").selectOption(VALID.projectType);
  await page.getByLabel("What do you need?").fill(VALID.message);
  await page.getByRole("button", { name: "Send message" }).click();

  await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
});

test("a filled honeypot gets a fake success without exposing the trap", async ({ request }) => {
  const response = await request.post("/api/contact", {
    data: { ...VALID, website: "http://spam.example" },
    headers: { "x-forwarded-for": "203.0.113.11" },
  });

  expect(response.status()).toBe(201);
  expect(await response.json()).toHaveProperty("message", expect.any(String));
});

test("an oversized JSON body is rejected before parsing", async ({ request }) => {
  const response = await request.post("/api/contact", {
    data: JSON.stringify({ ...VALID, message: "x".repeat(20_000) }),
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": "203.0.113.14",
    },
  });

  expect(response.status()).toBe(413);
  expect((await response.json()).error.code).toBe("REQUEST_TOO_LARGE");
});

test("a cross-origin browser submission is rejected", async ({ request }) => {
  const response = await request.post("/api/contact", {
    data: VALID,
    headers: {
      origin: "https://attacker.example",
      "x-forwarded-for": "203.0.113.15",
    },
  });

  expect(response.status()).toBe(403);
  expect((await response.json()).error.code).toBe("ORIGIN_FORBIDDEN");
});

test("a valid submission is accepted", async ({ page }) => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": "203.0.113.12" });
  await page.goto("/contact");

  await page.getByLabel("Your name").fill(VALID.name);
  await page.getByLabel("Email").fill(VALID.email);
  await page.getByLabel("Project type").selectOption(VALID.projectType);
  await page.getByLabel("Budget (optional)").selectOption(VALID.budgetRange);
  await page.getByLabel("What do you need?").fill(VALID.message);
  await page.getByRole("button", { name: "Send message" }).click();

  const confirmation = page.getByRole("status");
  await expect(confirmation).toContainText("Message sent");

  await confirmation.getByRole("button", { name: "Send another message" }).click();
  await expect(page.getByRole("button", { name: "Send message" })).toBeVisible();
});

test("the sixth message within the hour is rate limited", async ({ request }) => {
  /**
   * A per-run random address keeps this test's bucket to itself. The limiter's
   * in-memory store is shared by every project and retry served by the same dev
   * server, so a fixed address arrives already exhausted.
   */
  const octet = () => Math.floor(Math.random() * 254) + 1;
  const headers = { "x-forwarded-for": `10.${octet()}.${octet()}.${octet()}` };
  const statuses: number[] = [];

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const response = await request.post("/api/contact", { data: VALID, headers });
    statuses.push(response.status());
  }

  expect(statuses.slice(0, 5)).toEqual([201, 201, 201, 201, 201]);
  expect(statuses.at(-1)).toBe(429);
});

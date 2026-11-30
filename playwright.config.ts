import { defineConfig, devices } from "@playwright/test";

/**
 * E2E + accessibility suite (§5). Runs against a production build on
 * http://localhost:3000. Browsers must be installed once with
 * `npx playwright install`.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "desktop-firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "desktop-webkit", use: { ...devices["Desktop Safari"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
    /**
     * The iPad descriptor inherits WebKit, so it is pinned to Chromium at the
     * 768px breakpoint here (§10 responsive widths). Desktop Safari already
     * covers WebKit via `desktop-webkit`.
     */
    {
      name: "tablet-chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 768, height: 1024 }, hasTouch: true },
    },
  ],
  webServer: {
    command: "npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      /**
       * The contact tests send their own `x-forwarded-for` so each case gets a
       * private rate-limit bucket. Without a salt `hashIp` returns null and every
       * request collapses into one shared "anonymous" bucket (§4.5). Test mode
       * permits the production build to exercise the no-service fallback.
       */
      IP_HASH_SALT: "e2e-only-salt",
      CONTACT_TEST_MODE: "true",
    },
  },
});

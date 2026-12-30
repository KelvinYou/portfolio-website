import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end suite: `npm run test:e2e`. See docs/testing.md.
 *
 * Runs against a dev server on :3000 (reused if one is already up) or any
 * deployment via E2E_BASE_URL. Uses the system Chrome channel, so no browser
 * download is needed. The chat is mocked by default; `LIVE_CHAT=1` adds one
 * test that spends a real free-tier request.
 */
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "e2e",
  outputDir: "test-results",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
  ],
  use: {
    baseURL,
    channel: "chrome",
    colorScheme: "dark",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop",
      testIgnore: /mobile\.spec\.ts/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      testMatch: /(mobile|gallery|architecture)\.spec\.ts/,
      use: { ...devices["Pixel 7"], channel: "chrome" },
    },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        // CI runs against the production build it just made.
        command: process.env.CI ? "npm run start" : "npm run dev",
        url: baseURL,
        reuseExistingServer: true,
        timeout: 120_000,
      },
});

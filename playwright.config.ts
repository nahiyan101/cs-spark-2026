import { defineConfig, devices } from "@playwright/test";

const port = process.env.E2E_PORT ?? "3100";
const url = `http://localhost:${port}`;

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: `test-results/${port}`,
  timeout: 60_000,
  workers: 1, // the tests share one demo database
  use: {
    baseURL: url,
    screenshot: "only-on-failure",
    actionTimeout: 10_000,
    // Set PW_CHANNEL=msedge or chrome to use an installed browser.
    channel: process.env.PW_CHANNEL,
  },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: `npx next start -H localhost -p ${port}`,
    url,
    timeout: 60_000,
    env: { DATABASE_URL: "", PGLITE_DIR: "memory://" },
  },
});

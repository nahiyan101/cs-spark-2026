import { defineConfig, devices } from "@playwright/test";

const port = process.env.E2E_PORT ?? "3100";
// Set E2E_URL to test a deployed site instead of starting a local server.
const url = process.env.E2E_URL ?? `http://localhost:${port}`;

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: `test-results/${port}`,
  timeout: 120_000,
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
  webServer: process.env.E2E_URL ? undefined : {
    command: `npx next start -H localhost -p ${port}`,
    url,
    timeout: 60_000,
    // No key: local browser tests cost nothing and cover the "AI is not available" path.
    env: { DATABASE_URL: "", PGLITE_DIR: "memory://", OPENAI_API_KEY: "" },
  },
});

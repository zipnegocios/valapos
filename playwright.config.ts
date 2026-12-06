import { defineConfig } from "@playwright/test";

const baseURL = process.env.QA_BASE_URL || "http://127.0.0.1:3105";

export default defineConfig({
  testDir: "./e2e",
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ["list"],
    ["html", { outputFolder: "qa-results/playwright-html", open: "never" }],
    ["json", { outputFile: "qa-results/playwright-results.json" }],
  ],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
});

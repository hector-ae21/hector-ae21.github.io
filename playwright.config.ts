import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  forbidOnly: Boolean(process.env["CI"]),
  use: { ...devices["Desktop Chrome"], baseURL: "http://localhost:4329" },
  webServer: {
    command: "npm run preview -- --port 4329 --ignore-lock",
    url: "http://localhost:4329",
    reuseExistingServer: false,
  },
});

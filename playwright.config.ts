const { defineConfig, devices } = require("@playwright/test") as typeof import("@playwright/test");

require("dotenv").config();

const { getBaseUrl } =
  require("./config/environments") as
  typeof import("./config/environments");

module.exports = defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",

  timeout: 30_000,

  expect: {
    timeout: 5_000,
  },

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 2 : 0,

  workers: process.env.CI ? 2 : undefined,

  reporter: [
    ["list"],
    ["html", { open: "never" }],
  ],

  use: {
    baseURL: getBaseUrl(),
    testIdAttribute: "data-test",

    headless: true,

    actionTimeout: 10_000,

    screenshot: "only-on-failure",
    video: "retain-on-failure",
    trace: "retain-on-failure",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],
});
import playwright = require("@playwright/test");

const { test, expect } = playwright;

test("debugging exercise - incorrect page title", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Incorrect Title");
});
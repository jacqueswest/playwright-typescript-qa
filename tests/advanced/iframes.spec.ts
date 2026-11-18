import fixtures = require("../../fixtures/test-fixtures");

const { test, expect } = fixtures;

test("should interact with content inside an iframe", async ({ page }) => {
  await page.goto("https://the-internet.herokuapp.com/iframe");

  const editor = page
    .frameLocator("#mce_0_ifr")
    .locator("body");

  await expect(editor).toBeVisible();

  await editor.fill("Playwright iframe automation");

  await expect(editor).toHaveText(
    "Playwright iframe automation"
  );
});
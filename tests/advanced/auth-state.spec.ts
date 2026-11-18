import fixtures = require("../../fixtures/test-fixtures");

const { test, expect } = fixtures;

test.use({
  storageState: "playwright/.auth/user.json",
});

test("should open inventory using saved authentication", async ({ page }) => {
  await page.goto("https://www.saucedemo.com/inventory.html");

  await expect(page).toHaveURL(/inventory\.html/);

  await expect(
    page.getByTestId("inventory-container")
  ).toBeVisible();
});
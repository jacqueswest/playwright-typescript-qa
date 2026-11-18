import fixtures = require("../../fixtures/test-fixtures");

const { test, expect } = fixtures;

test("should open and validate a new browser window", async ({ page }) => {
  await page.goto("https://the-internet.herokuapp.com/windows");

  const [newPage] = await Promise.all([
    page.waitForEvent("popup"),
    page.getByRole("link", { name: "Click Here" }).click(),
  ]);

  await newPage.waitForLoadState();

  await expect(
    newPage.getByRole("heading", { name: "New Window" })
  ).toBeVisible();

  await newPage.close();

  await expect(page).toHaveURL(/\/windows$/);
});
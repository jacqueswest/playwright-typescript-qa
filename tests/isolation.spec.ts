import playwright = require("@playwright/test");

const { test, expect } = playwright;

test.describe("Browser context isolation", () => {

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test.afterEach(async ({ page }, testInfo) => {
  console.log(`Test: ${testInfo.title}`);
  console.log(`Status: ${testInfo.status}`);
  console.log(`Duration: ${testInfo.duration}ms`);

  if (testInfo.status !== testInfo.expectedStatus) {
    const screenshot = await page.screenshot();

    await testInfo.attach("failure-screenshot", {
      body: screenshot,
      contentType: "image/png",
    });
  }
});

  test("should authenticate a valid user", async ({ page }) => {
    await page.getByTestId("username").fill("standard_user");
    await page.getByTestId("password").fill("secret_sauce");
    await page.getByTestId("login-button").click();

    await expect(page).toHaveURL(/inventory\.html/);
  });

  test("should start a new test without an authenticated session", async ({ page }) => {
    await expect(page.getByTestId("login-button")).toBeVisible();
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

});
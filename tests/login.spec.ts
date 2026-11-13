import playwright = require("@playwright/test");

const { test, expect } = playwright;

test.describe("Login functionality", () => {

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should display the login page", async ({ page }) => {
    await expect(page).toHaveTitle("Swag Labs");

    await expect(
      page.locator('[data-test="username"]')
    ).toBeVisible();

    await expect(
      page.locator('[data-test="password"]')
    ).toBeVisible();
  });

  test("should login with valid credentials", async ({ page }) => {
    await page.locator('[data-test="username"]').fill("standard_user");
    await page.locator('[data-test="password"]').fill("secret_sauce");

    await page.locator('[data-test="login-button"]').click();

    await expect(page).toHaveURL(/inventory\.html/);

    await expect(
      page.locator('[data-test="inventory-container"]')
    ).toBeVisible();
  });

  test("should display an error for invalid credentials", async ({ page }) => {
    await page.locator('[data-test="username"]').fill("invalid_user");
    await page.locator('[data-test="password"]').fill("wrong_password");

    await page.locator('[data-test="login-button"]').click();

    await expect(
      page.locator('[data-test="error"]')
    ).toContainText("Username and password do not match");
  });

});
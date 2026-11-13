import playwright = require("@playwright/test");

const { test, expect } = playwright;

test("should allow a logged-in user to logout", async ({ page }) => {

  await page.goto("/");

  await page.locator('[data-test="username"]').fill("standard_user");
  await page.locator('[data-test="password"]').fill("secret_sauce");

  await page.locator('[data-test="login-button"]').click();

  await expect(page).toHaveURL(/inventory\.html/);

  await page.locator("#react-burger-menu-btn").click();

  await page.locator('[data-test="logout-sidebar-link"]').click();

  await expect(
    page.locator('[data-test="login-button"]')
  ).toBeVisible();

});


test("should show a username-required error when username is empty", async ({ page }) => {

  await page.goto("/");

  await page.locator('[data-test="login-button"]').click();

  await expect(page.locator('[data-test="error"]')).toHaveText(
    "Epic sadface: Username is required"
  );

});
import fixtures = require("../fixtures/test-fixtures");

const { test, expect } = fixtures;

test.describe("Login functionality", () => {

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.navigate();
  });

  test("should display the login page", async ({ loginPage }) => {
    await expect(loginPage.currentPage).toHaveTitle("Swag Labs");

    await expect(loginPage.usernameInput).toBeVisible();

    await expect(loginPage.passwordInput).toBeVisible();
  });

  test("should login with valid credentials", async ({ loginPage, inventoryPage }) => {
    await loginPage.login("standard_user", "secret_sauce");

    await expect(loginPage.currentPage).toHaveURL(/inventory\.html/);

    await expect(
      inventoryPage.inventoryContainer
    ).toBeVisible();
  });

  test("should display an error for invalid credentials", async ({ loginPage }) => {
    await loginPage.login("invalid_user", "wrong_password");

    await expect(
      loginPage.errorMessage
    ).toContainText("Username and password do not match");
  });

});
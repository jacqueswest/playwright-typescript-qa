import fixtures = require("../fixtures/test-fixtures");
const { test, expect } = fixtures;

test("should allow a logged-in user to logout", async ({ loginPage, inventoryPage }) => {

  await loginPage.navigate();
  await loginPage.login("standard_user", "secret_sauce");

  await expect(loginPage.currentPage).toHaveURL(/inventory\.html/);

  await inventoryPage.logout();

  await expect(
    loginPage.loginButton
  ).toBeVisible();

});


test("should show a username-required error when username is empty", async ({ loginPage }) => {

  await loginPage.navigate();

  await loginPage.loginButton.click();

  await expect(loginPage.errorMessage).toHaveText("Epic sadface: Username is required");

});
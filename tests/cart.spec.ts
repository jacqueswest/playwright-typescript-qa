import fixtures = require("../fixtures/test-fixtures");
const { test, expect } = fixtures;

test.describe("Shopping cart functionality", () => {

  test.beforeEach(async ({ loginPage, inventoryPage }) => {
    await loginPage.navigate();

    await loginPage.login("standard_user", "secret_sauce");

    await expect(loginPage.currentPage).toHaveURL(/inventory\.html/);

    await expect(
      inventoryPage.inventoryContainer
    ).toBeVisible();

  });

  test("should add a product to the cart", async ({ inventoryPage }) => {

    await inventoryPage.addBackpackToCart();

    await expect(
      inventoryPage.cartBadge
    ).toHaveText("1");

    await inventoryPage.openCart();

    await expect(
      inventoryPage.products.nth(0)
    ).toBeVisible();
  });

  test("should remove a product from the cart", async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addBackpackToCart();

    await expect(
      inventoryPage.cartBadge
    ).toHaveText("1");

    await cartPage.removeBackpack();

    await expect(
      inventoryPage.cartBadge
    ).toHaveCount(0);

    await expect(
      inventoryPage.addToCartButton
    ).toBeVisible();
  });

});
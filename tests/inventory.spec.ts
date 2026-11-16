import fixtures = require("../fixtures/test-fixtures");

const { test, expect } = fixtures;

test.describe("Inventory functionality", () => {

  test.beforeEach(async ({ loginPage, inventoryPage }) => {
    await loginPage.navigate();
    await loginPage.login("standard_user", "secret_sauce");
    await expect(loginPage.currentPage).toHaveURL(/inventory\.html/);
  });

  test("should display available products", async ({ inventoryPage }) => {
    const products = inventoryPage.products;

    await expect(products).toHaveCount(6);

    await expect(
      inventoryPage.inventoryContainer.getByText("Sauce Labs Backpack", { exact: true })
    ).toBeVisible();
  });

  test("should sort products by price low to high", async ({ inventoryPage }) => {
    await inventoryPage.sortProducts({ direction: "lohi" });

    const numericPrices = (await inventoryPage.getProductPrices());

    const sortedPrices = [...numericPrices].sort((a, b) => a - b);

    expect(numericPrices).toEqual(sortedPrices);
  });


    test("should sort products by price high to low", async ({ inventoryPage }) => {
    await inventoryPage.sortProducts({ direction: "hilo" });

    const numericPrices = (await inventoryPage.getProductPrices());

    const sortedPrices = [...numericPrices].sort((a, b) => b - a);

    expect(numericPrices).toEqual(sortedPrices);
  });

});

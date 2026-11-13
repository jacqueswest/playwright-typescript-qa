import playwright = require("@playwright/test");

const { test, expect } = playwright;

test.describe("Inventory functionality", () => {

  test.beforeEach(async ({ page }) => {
    await page.goto("/");

    await page.getByTestId("username").fill("standard_user");
    await page.getByTestId("password").fill("secret_sauce");
    await page.getByTestId("login-button").click();

    await expect(page).toHaveURL(/inventory\.html/);
  });

  test("should display available products", async ({ page }) => {
    const products = page.locator(".inventory_item");

    await expect(products).toHaveCount(6);

    await expect(
      page.getByText("Sauce Labs Backpack", { exact: true })
    ).toBeVisible();
  });

  test("should sort products by price low to high", async ({ page }) => {
    await page.getByTestId("product-sort-container").selectOption("lohi");

    const prices = await page.locator(".inventory_item_price").allTextContents();

    const numericPrices = prices.map(price =>
      Number(price.replace("$", ""))
    );

    const sortedPrices = [...numericPrices].sort((a, b) => a - b);

    expect(numericPrices).toEqual(sortedPrices);
  });


    test("should sort products by price high to low", async ({ page }) => {
    await page.getByTestId("product-sort-container").selectOption("hilo");

    const prices = await page.locator(".inventory_item_price").allTextContents();

    const numericPrices = prices.map(price =>
      Number(price.replace("$", ""))
    );

    const sortedPrices = [...numericPrices].sort((a, b) => b - a);

    expect(numericPrices).toEqual(sortedPrices);
  });

});


import fixtures = require("../fixtures/test-fixtures");

const { test, expect } = fixtures;

test("should complete a shopping cart workflow", async ({
  page,
  loginPage,
  inventoryPage,
  cartPage,
}) => {
  await loginPage.navigate();

const username = process.env.TEST_USERNAME;
const password = process.env.TEST_PASSWORD;

if (!username || !password) {
  throw new Error("Missing test credentials");
}

await loginPage.login(username, password);

  await expect(page).toHaveURL(/inventory\.html/);

  await inventoryPage.addBackpackToCart();

  await expect(inventoryPage.cartBadge).toHaveText("1");

  await inventoryPage.openCart();

  await expect(cartPage.backpack).toBeVisible();
});
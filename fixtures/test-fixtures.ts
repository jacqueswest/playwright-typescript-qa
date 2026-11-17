import playwright = require("@playwright/test");
import LoginPage = require("../pages/LoginPage");
import inventoryPageModule = require("../pages/InventoryPage");
import cartPageModule = require("../pages/CartPage");
import api = require("../api/PostsApi");

const { test: base, expect } = playwright;
const { InventoryPage } = inventoryPageModule;
const { CartPage } = cartPageModule;
const { PostsApi } = api;

type Fixtures = {
  loginPage: InstanceType<typeof LoginPage>;
  inventoryPage: InstanceType<typeof InventoryPage>;
  cartPage: InstanceType<typeof CartPage>;
  postsApi: InstanceType<typeof PostsApi>;
};

const test = base.extend<Fixtures>({
  loginPage: async ({ page }: { page: playwright.Page }, use: (loginPage: InstanceType<typeof LoginPage>) => Promise<void>) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use: (inventoryPage: InstanceType<typeof InventoryPage>) => Promise<void>) => {
    await use(new InventoryPage(page));
  },

  cartPage: async ({ page }, use: (cartPage: InstanceType<typeof CartPage>) => Promise<void>) => {
    await use(new CartPage(page));
  },

  postsApi: async ({ request }, use: (postsApi: InstanceType<typeof PostsApi>) => Promise<void>) => {
    await use(new PostsApi(request));
  },
});

export = { test, expect };
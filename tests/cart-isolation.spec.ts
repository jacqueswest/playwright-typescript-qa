import playwright = require("@playwright/test");
import type { Page } from "@playwright/test";

const { test, expect } = playwright;

async function login(page: Page): Promise<void> {
  await page.goto("https://www.saucedemo.com/");

  await page.getByTestId("username").fill("standard_user");
  await page.getByTestId("password").fill("secret_sauce");
  await page.getByTestId("login-button").click();

  await expect(page).toHaveURL(/inventory\.html/);
}

test("shopping cart state is isolated", async ({ browser }) => {
  const contextA = await browser.newContext();
  let contextB: Awaited<ReturnType<typeof browser.newContext>> | undefined;

  try {
    contextB = await browser.newContext();

    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();

    await login(pageA);
    await login(pageB);

    await pageA.getByTestId(
      "add-to-cart-sauce-labs-backpack"
    ).click();

    await expect(
      pageA.getByTestId("shopping-cart-badge")
    ).toHaveText("1");

    await expect(
      pageB.getByTestId("shopping-cart-badge")
    ).toHaveCount(0);
  } finally {
    await contextB?.close();
    await contextA.close();
  }
});
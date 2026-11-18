import fixtures = require("../../fixtures/test-fixtures");

const { test, expect } = fixtures;

test("should accept a JavaScript confirmation", async ({ page }) => {
  await page.goto("https://the-internet.herokuapp.com/javascript_alerts");

  page.once("dialog", async dialog => {
    expect(dialog.type()).toBe("confirm");
    await dialog.accept();
  });

  await page.getByRole("button", {
    name: "Click for JS Confirm",
  }).click();

  await expect(page.locator("#result")).toHaveText(
    "You clicked: Ok"
  );
});

test("should dismiss a JavaScript confirmation", async ({ page }) => {
  await page.goto("https://the-internet.herokuapp.com/javascript_alerts");

  page.once("dialog", async dialog => {
    await dialog.dismiss();
  });

  await page.getByRole("button", {
    name: "Click for JS Confirm",
  }).click();

  await expect(page.locator("#result")).toHaveText(
    "You clicked: Cancel"
  );
});

test("should enter text into a JavaScript prompt", async ({ page }) => {
  await page.goto("https://the-internet.herokuapp.com/javascript_alerts");

  page.once("dialog", async dialog => {
    expect(dialog.type()).toBe("prompt");
    await dialog.accept("Playwright Week 7");
  });

  await page.getByRole("button", {
    name: "Click for JS Prompt",
  }).click();

  await expect(page.locator("#result")).toHaveText(
    "You entered: Playwright Week 7"
  );
});
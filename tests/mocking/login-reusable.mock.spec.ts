
import { test, expect } from "@playwright/test";
import { mockLoginServiceUnavailable } from "../../mocks/handlers/auth.mock";

test("should handle authentication service outage", async ({ page }) => {
  const username = process.env.RWA_USERNAME;
  const password = process.env.RWA_PASSWORD;

  if (!username || !password) {
    throw new Error("RWA credentials are not configured");
  }

  await mockLoginServiceUnavailable(page);

  await page.goto("http://localhost:3000");

  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);

  const responsePromise = page.waitForResponse(
    (response) =>
      response.url() === "http://localhost:3001/login" &&
      response.request().method() === "POST"
  );

  await page.getByRole("button", { name: /Sign In/i }).click();

  const response = await responsePromise;

  expect(response.status()).toBe(503);

  await expect(
    page.getByText("Username or password is invalid")
  ).toBeVisible();
});

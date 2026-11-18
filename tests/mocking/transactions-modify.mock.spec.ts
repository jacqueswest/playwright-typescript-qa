
import { test, expect } from "@playwright/test";
import {
  mockModifiedPublicTransactions,
  MOCK_DESCRIPTION,
} from "../../mocks/handlers/transactions-modify.mock";

test("should display modified transaction data", async ({ page }) => {
  const username = process.env.RWA_USERNAME;
  const password = process.env.RWA_PASSWORD;

  if (!username || !password) {
    throw new Error("RWA credentials are not configured");
  }

  await mockModifiedPublicTransactions(page);

  await page.goto("http://localhost:3000");

  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);

  // Register the response listener before login triggers requests.
  const transactionResponsePromise = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/transactions/public" &&
      response.request().method() === "GET"
  );

  await page.getByRole("button", {
    name: "Sign In",
    exact: true,
  }).click();

  const response = await transactionResponsePromise;

  expect(response.status()).toBe(200);

  const body = await response.json();

  expect(body.results.length).toBeGreaterThan(0);
  expect(body.results[0].description).toBe(MOCK_DESCRIPTION);
  expect(body.results[0].amount).toBe(99999);

  console.log("MOCKED RESPONSE VERIFIED:", {
    transactionId: body.results[0].id,
    description: body.results[0].description,
    amount: body.results[0].amount,
    totalTransactions: body.results.length,
  });

  // Verify the modified description appears in the frontend.
  await expect(
    page.getByText(MOCK_DESCRIPTION, { exact: true })
  ).toBeVisible();

  console.log("PASS: Modified transaction displayed in UI");
});

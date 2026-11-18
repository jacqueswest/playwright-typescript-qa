
import { test, expect } from "@playwright/test";
import { mockEmptyPublicTransactions } from "../../mocks/handlers/transactions.mock";

test("should handle an empty public transaction feed", async ({
  page,
}) => {
  const username = process.env.RWA_USERNAME;
  const password = process.env.RWA_PASSWORD;

  if (!username || !password) {
    throw new Error("RWA credentials are not configured");
  }

  // Mock only the public transaction endpoint.
  await mockEmptyPublicTransactions(page);

  await page.goto("http://localhost:3000");

  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);

const transactionResponsePromise = page.waitForResponse(
  (response) =>
    new URL(response.url()).pathname === "/transactions/public" &&
    response.request().method() === "GET"
);

  await page.getByRole("button", {
    name: /Sign In/i,
  }).click();

  // Authentication remains real.
  await expect(
    page.getByRole("button", { name: /Sign In/i })
  ).not.toBeVisible();

  // Wait for the mocked public transaction response.
  // This assumes the app requests the public feed after login.
  const response = await transactionResponsePromise;

// Verify the mocked API returned no transactions
expect(response.status()).toBe(200);

const body = await response.json();

expect(body.results).toEqual([]);
expect(body.pageData.hasNextPages).toBe(false);

// Verify the frontend displays the correct empty state
await expect(
  page.getByTestId("empty-list-header")
).toContainText("No Transactions");

// Verify the user can create a transaction
const createTransactionButton = page.getByTestId(
  "transaction-list-empty-create-transaction-button"
);

await expect(createTransactionButton).toBeVisible();
await expect(createTransactionButton).toHaveText("Create A Transaction");
await expect(createTransactionButton).toHaveAttribute(
  "href",
  "/transaction/new"
);

console.log("PASS: Empty transaction state displayed correctly");
});

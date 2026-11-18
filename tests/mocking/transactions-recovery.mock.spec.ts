
import { test, expect } from "@playwright/test";
import { mockIntermittentPublicTransactions } from "../../mocks/handlers/transactions-intermittent.mock";

test.describe("Transaction API recovery", () => {
  test("should recover after a network failure and page refresh", async ({
    page,
  }) => {
    test.setTimeout(45000);

    const username = process.env.RWA_USERNAME;
    const password = process.env.RWA_PASSWORD;

    if (!username || !password) {
      throw new Error("RWA credentials are not configured");
    }

    // First request fails; subsequent requests reach the backend.
    const tracker = await mockIntermittentPublicTransactions(
      page,
      0
    );

    await page.goto("http://localhost:3000");

    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password").fill(password);

    const failedRequestPromise = page.waitForEvent(
      "requestfailed",
      {
        predicate: (request) =>
          new URL(request.url()).origin ===
            "http://localhost:3001" &&
          new URL(request.url()).pathname ===
            "/transactions/public" &&
          request.method() === "GET",
      }
    );

    await page.getByRole("button", {
      name: "Sign In",
      exact: true,
    }).click();

    const failedRequest = await failedRequestPromise;

    expect(failedRequest.failure()).not.toBeNull();
    expect(tracker.getFailedCount()).toBe(1);

    // Verify the observed UI state after failure.
    await expect(
      page.getByTestId("empty-list-header")
    ).toContainText("No Transactions");

    console.log("INITIAL FAILURE CONFIRMED");

    // Register the response listener BEFORE refreshing.
    const recoveredResponsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).origin ===
          "http://localhost:3001" &&
        new URL(response.url()).pathname ===
          "/transactions/public" &&
        response.request().method() === "GET" &&
        response.status() === 200
    );

    // User-triggered recovery.
    await page.reload();

    const recoveredResponse = await recoveredResponsePromise;

    expect(recoveredResponse.status()).toBe(200);

    const body = await recoveredResponse.json();

    expect(Array.isArray(body.results)).toBe(true);

    expect(tracker.getCallCount()).toBeGreaterThanOrEqual(2);
    expect(tracker.getFailedCount()).toBe(1);
    expect(tracker.getSuccessCount()).toBeGreaterThanOrEqual(1);

    // Verify the loading skeleton disappears.
    await expect(
      page.getByTestId("list-skeleton")
    ).toBeHidden();

    // Verify transactions are displayed after recovery.
    const transactionAmounts = page.locator(
      '[data-test^="transaction-amount-"]'
    );

    expect(body.results.length).toBeGreaterThan(0);

    await expect(
      transactionAmounts.first()
    ).toBeVisible();

    console.log("RECOVERY SUCCESSFUL:", {
      totalRequests: tracker.getCallCount(),
      failedRequests: tracker.getFailedCount(),
      forwardedRequests: tracker.getSuccessCount(),
      transactionsReturned: body.results.length,
      transactionsDisplayed: await transactionAmounts.count(),
    });
  });
});

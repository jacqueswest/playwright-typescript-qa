
import { test, expect } from "@playwright/test";
import {
  mockPublicTransactionsNetworkFailure,
} from "../../mocks/handlers/transactions-network.mock";

test.describe("Transaction API network failures", () => {
  test("should handle a failed transaction request", async ({
    page,
  }) => {
    const username = process.env.RWA_USERNAME;
    const password = process.env.RWA_PASSWORD;

    if (!username || !password) {
      throw new Error("RWA credentials are not configured");
    }

    // Install the network failure mock before navigation.
    const tracker =
      await mockPublicTransactionsNetworkFailure(page);

    await page.goto("http://localhost:3000");

    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password").fill(password);

    // Register listener before clicking Sign In.
    // Network failures emit requestfailed, not a normal response.
    const failedRequestPromise = page.waitForEvent(
      "requestfailed",
      {
        predicate: (request) =>
          new URL(request.url()).pathname ===
            "/transactions/public" &&
          request.method() === "GET",
        timeout: 15000,
      }
    );

    await page.getByRole("button", {
      name: "Sign In",
      exact: true,
    }).click();

    const failedRequest = await failedRequestPromise;

    // Confirm the correct endpoint failed.
    expect(failedRequest.method()).toBe("GET");

    expect(
      new URL(failedRequest.url()).pathname
    ).toBe("/transactions/public");

    // Confirm the request failed.
    const failure = failedRequest.failure();

    expect(failure).not.toBeNull();

    console.log("FAILED REQUEST:", {
      url: failedRequest.url(),
      method: failedRequest.method(),
      failure: failure?.errorText,
    });

    expect(failure?.errorText).toBe("net::ERR_FAILED");

    // Verify our mock handler was actually executed.
    expect(tracker.getCallCount()).toBeGreaterThan(0);

    expect(
      tracker.getRequestedUrls()
    ).toContain(failedRequest.url());

    // Verify the observed UI behavior after the network failure.
    await expect(
      page.getByTestId("empty-list-header")
    ).toBeVisible();

    await expect(
      page.getByTestId("empty-list-header")
    ).toContainText("No Transactions");

    const createTransactionButton = page.getByTestId(
      "transaction-list-empty-create-transaction-button"
    );

    await expect(createTransactionButton).toBeVisible();

    await expect(createTransactionButton).toHaveText(
      "Create A Transaction"
    );

    console.log(
      "UI BEHAVIOR: Network failure displays No Transactions"
    );

  });
});

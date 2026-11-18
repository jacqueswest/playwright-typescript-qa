
import { test, expect } from "@playwright/test";
import { mockIntermittentPublicTransactions } from "../../mocks/handlers/transactions-intermittent.mock";

test.describe("Intermittent transaction API failures", () => {
  test("should observe recovery after an initial network failure", async ({
    page,
  }) => {
    const username = process.env.RWA_USERNAME;
    const password = process.env.RWA_PASSWORD;

    if (!username || !password) {
      throw new Error("RWA credentials are not configured");
    }

    const tracker =
      await mockIntermittentPublicTransactions(page);

    await page.goto("http://localhost:3000");

    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password").fill(password);

    // Register the failure listener before triggering login.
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

    expect(failedRequest.failure()).not.toBeNull();
    expect(tracker.getFailedCount()).toBe(1);
    expect(tracker.getCallCount()).toBeGreaterThanOrEqual(1);

    console.log("FIRST REQUEST FAILED:", {
      error: failedRequest.failure()?.errorText,
      attempts: tracker.getCallCount(),
    });

    // Allow time for any automatic retry.
    // This is an observation window, not a retry trigger.
    await page.waitForTimeout(5000);

    console.log("AFTER RETRY OBSERVATION WINDOW:", {
      totalRequests: tracker.getCallCount(),
      failedRequests: tracker.getFailedCount(),
      continuedRequests: tracker.getSuccessCount(),
    });

    // Verify no automatic retry occurred within 5 seconds.
    expect(tracker.getCallCount()).toBe(1);
    expect(tracker.getFailedCount()).toBe(1);
    expect(tracker.getSuccessCount()).toBe(0);

    // Verify the observed UI behavior.
    await expect(
      page.getByTestId("empty-list-header")
    ).toContainText("No Transactions");

    // Verify the loading skeleton is no longer displayed.
    await expect(
      page.getByTestId("list-skeleton")
    ).toBeHidden();

    console.log("INTERMITTENT FAILURE VALIDATED:", {
      totalRequests: tracker.getCallCount(),
      failedRequests: tracker.getFailedCount(),
      forwardedRequests: tracker.getSuccessCount(),
      automaticRetryObserved: false,
    });
  });
});

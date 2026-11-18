
import { test, expect } from "@playwright/test";
import { mockPublicTransactionsTimeout } from "../../mocks/handlers/transactions-timeout.mock";

test.describe("Transaction API timeout behavior", () => {
  test("should remain in loading state while API is delayed", async ({
    page,
  }) => {
    test.setTimeout(30000);

    const username = process.env.RWA_USERNAME;
    const password = process.env.RWA_PASSWORD;

    if (!username || !password) {
      throw new Error("RWA credentials are not configured");
    }

    const tracker = await mockPublicTransactionsTimeout(
      page,
      10000
    );

    await page.goto("http://localhost:3000");

    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password").fill(password);

    await page.getByRole("button", {
      name: "Sign In",
      exact: true,
    }).click();

    const skeleton = page.getByTestId("list-skeleton");

    // Verify the application starts loading.
    await expect(skeleton).toBeVisible();

    // Observe whether the request remains pending
    // beyond our chosen 5-second threshold.
    await page.waitForTimeout(5000);

    expect(tracker.getCallCount()).toBeGreaterThan(0);

    // This characterizes current application behavior.
    // If the application implements an earlier timeout,
    // this assertion may fail.
    await expect(skeleton).toBeVisible();

    await expect(
      page.getByTestId("empty-list-header")
    ).not.toBeVisible();

    console.log(
      "TIMEOUT OBSERVATION: Skeleton still visible after 5 seconds"
    );


    // Wait for the loading skeleton to disappear.
    await expect(skeleton).toBeHidden({
      timeout: 15000,
    });

    // Verify that the application did not display
    // the empty transaction state.
    await expect(
      page.getByTestId("empty-list-header")
    ).not.toBeVisible();

    // Verify that the real transaction list is populated.
    const transactionAmounts = page.locator(
      '[data-test^="transaction-amount-"]'
    );

    await expect(transactionAmounts.first()).toBeVisible({
      timeout: 10000,
    });

    expect(await transactionAmounts.count()).toBeGreaterThan(0);

    console.log("TIMEOUT TEST COMPLETED:", {
      interceptedRequests: tracker.getCallCount(),
      displayedTransactions: await transactionAmounts.count(),
      loadingSkeletonHidden: true,
    });
  });
});

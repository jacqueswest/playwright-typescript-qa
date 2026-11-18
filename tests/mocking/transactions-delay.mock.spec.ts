
import { test, expect } from "@playwright/test";
import { mockDelayedPublicTransactions } from "../../mocks/handlers/transactions-delay.mock";

test.describe("Delayed transaction API responses", () => {
  test("should wait for delayed transactions", async ({
    page,
  }) => {
    const username = process.env.RWA_USERNAME;
    const password = process.env.RWA_PASSWORD;

    if (!username || !password) {
      throw new Error("RWA credentials are not configured");
    }

    const delay = 5000; // Delay in milliseconds

    const tracker = await mockDelayedPublicTransactions(
      page,
      delay
    );

    await page.goto("http://localhost:3000");

    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password").fill(password);

    const responsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname ===
          "/transactions/public" &&
        response.request().method() === "GET"
    );

    const startTime = Date.now();

    await page.getByRole("button", {
      name: "Sign In",
      exact: true,
    }).click();

    // Verify the skeleton appears while waiting for the API.
    const skeleton = page.getByTestId("list-skeleton");

    await expect(skeleton).toBeVisible();

    // The application must not prematurely show an empty state.
    await expect(
      page.getByTestId("empty-list-header")
    ).not.toBeVisible();

    console.log("LOADING STATE: Skeleton is visible");

    const response = await responsePromise;
    const elapsedMs = Date.now() - startTime;

    expect(response.status()).toBe(200);

    expect(
      response.headers()["x-mock-source"]
    ).toBe("playwright-delayed");

    expect(tracker.getCallCount()).toBeGreaterThan(0);

    expect(elapsedMs).toBeGreaterThanOrEqual(delay);

    const body = await response.json();

    expect(Array.isArray(body.results)).toBe(true);

    console.log("DELAYED RESPONSE:", {
      elapsedMs,
      transactionCount: body.results.length,
      status: response.status(),
    });


    // Verify the loading skeleton disappears.
    await expect(
      page.getByTestId("list-skeleton")
    ).toBeHidden();

    if (body.results.length > 0) {
      // Real backend returned transactions.
      await expect(
        page.getByTestId("empty-list-header")
      ).not.toBeVisible();

      console.log(
        "SUCCESS: Transactions loaded after the delay"
      );
    } else {
      // Real backend returned an empty transaction list.
      await expect(
        page.getByTestId("empty-list-header")
      ).toContainText("No Transactions");

      console.log(
        "SUCCESS: Empty state displayed after loading"
      );
    }

  });
});

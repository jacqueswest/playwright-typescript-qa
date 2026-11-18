
import { test, expect } from "@playwright/test";
import {
  mockNetwork,
  type NetworkMockMode,
} from "../../mocks/utils/network.mock";

const API_URL = "http://localhost:3001/transactions/public";

const scenarios: {
  name: string;
  mode: NetworkMockMode;
  expectedFailure: boolean;
  delayMs?: number;
}[] = [
  {
    name: "permanent network failure",
    mode: "abort",
    expectedFailure: true,
  },
  {
    name: "delayed successful request",
    mode: "delay",
    delayMs: 3000,
    expectedFailure: false,
  },
  {
    name: "initial network failure",
    mode: "fail-once",
    expectedFailure: true,
  },
];

test.describe("Reusable network mocking framework", () => {
  for (const scenario of scenarios) {
    test(`should handle ${scenario.name}`, async ({ page }) => {
      const username = process.env.RWA_USERNAME;
      const password = process.env.RWA_PASSWORD;

      if (!username || !password) {
        throw new Error("RWA credentials are not configured");
      }

      const tracker = await mockNetwork(page, {
        url: API_URL,
        method: "GET",
        mode: scenario.mode,
        delayMs: scenario.delayMs,
      });

      await page.goto("http://localhost:3000");

      await page.getByLabel("Username").fill(username);
      await page.getByLabel("Password").fill(password);

      // Register both observers before triggering the request.
      const failedRequests: string[] = [];
      const successfulResponses: number[] = [];

      page.on("requestfailed", (request) => {
        if (request.url().startsWith(API_URL)) {
          failedRequests.push(request.url());
        }
      });

      page.on("response", (response) => {
        if (
          response.url().startsWith(API_URL) &&
          response.status() === 200
        ) {
          successfulResponses.push(response.status());
        }
      });

      await page.getByRole("button", {
        name: "Sign In",
        exact: true,
      }).click();

      // Wait for the expected network outcome.
      await expect
        .poll(() =>
          scenario.expectedFailure
            ? failedRequests.length
            : successfulResponses.length
        )
        .toBeGreaterThan(0);

      expect(tracker.getCallCount()).toBeGreaterThan(0);

      if (scenario.expectedFailure) {
        expect(tracker.getFailedCount()).toBe(1);

        await expect(
          page.getByTestId("empty-list-header")
        ).toContainText("No Transactions");
      } else {
        expect(tracker.getFailedCount()).toBe(0);

        await expect(
          page.getByTestId("list-skeleton")
        ).toBeHidden();

        const transactionAmounts = page.locator(
          '[data-test^="transaction-amount-"]'
        );

        await expect(
          transactionAmounts.first()
        ).toBeVisible();
      }

      console.log("FRAMEWORK SCENARIO PASSED:", {
        name: scenario.name,
        calls: tracker.getCallCount(),
        failures: tracker.getFailedCount(),
        forwarded: tracker.getForwardedCount(),
      });
    });
  }
});

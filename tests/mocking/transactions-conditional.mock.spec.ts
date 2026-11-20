
import { test, expect } from "@playwright/test";
import {
  mockConditionalPublicTransactions,
} from "../../mocks/handlers/transactions-conditional.mock";

const API_URL = "http://localhost:3001/transactions/public";

const scenarios = [
  {
    status: "complete",
    expectedStatus: 200,
    expectedCount: 1,
    expectedTransactionStatus: "complete",
  },
  {
    status: "pending",
    expectedStatus: 200,
    expectedCount: 1,
    expectedTransactionStatus: "pending",
  },
  {
    status: "all",
    expectedStatus: 200,
    expectedCount: 3,
    expectedTransactionStatus: null,
  },
  {
    status: "invalid",
    expectedStatus: 400,
    expectedCount: 0,
    expectedTransactionStatus: null,
  },
] as const;

test.describe("Conditional transaction API mocking", () => {
  for (const scenario of scenarios) {
    test(`should handle status=${scenario.status}`, async ({
      page,
    }) => {
      const tracker =
        await mockConditionalPublicTransactions(page);

      // Use browser fetch so requests pass through page.route().
      await page.goto("http://localhost:3000");

      const result = await page.evaluate(
        async ({ url, status }) => {
          const response = await fetch(
            `${url}?status=${status}`
          );

          return {
            status: response.status,
            headers: {
              source: response.headers.get("x-mock-source"),
              filter: response.headers.get("x-mock-filter"),
            },
            body: await response.json(),
          };
        },
        {
          url: API_URL,
          status: scenario.status,
        }
      );

      console.log("CONDITIONAL RESPONSE:", {
      status: scenario.status,
      httpStatus: result.status,
      sourceHeader: result.headers.source,
      filterHeader: result.headers.filter,
      body: result.body,
      });

      expect(result.status).toBe(scenario.expectedStatus);

      if (scenario.expectedStatus === 400) {
        expect(result.body.error).toContain(
          "Unsupported status"
        );
      } else {
        expect(result.headers.source).toBe(
          "playwright-conditional"
        );

        expect(result.headers.filter).toBe(
          scenario.status
        );

        expect(result.body.results).toHaveLength(
          scenario.expectedCount
        );

        if (scenario.expectedTransactionStatus) {
          for (const transaction of result.body.results) {
            expect(transaction.status).toBe(
              scenario.expectedTransactionStatus
            );
          }
        }
      }

      expect(tracker.getCallCount()).toBe(1);

      expect(tracker.getRequestedStatuses()).toEqual([
        scenario.status,
      ]);

      console.log("CONDITIONAL TEST PASSED:", {
        status: scenario.status,
        responseStatus: result.status,
        transactionCount: result.body.results?.length ?? 0,
      });
    });
  }
});

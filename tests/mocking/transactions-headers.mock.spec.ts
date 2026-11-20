
import { test, expect } from "@playwright/test";
import { mockTransactionsByHeader } from "../../mocks/handlers/transactions-headers.mock";

const API_URL = "http://localhost:3001/transactions/public";

const scenarios = [
  { version: "1", expectedStatus: 200, expectedCount: 1 },
  { version: "2", expectedStatus: 200, expectedCount: 3 },
  { version: "invalid", expectedStatus: 400, expectedCount: 0 },
];

test.describe("Conditional mocking using request headers", () => {
  for (const scenario of scenarios) {
    test(`should handle API version ${scenario.version}`, async ({
      page,
    }) => {
      await mockTransactionsByHeader(page);

      await page.goto("http://localhost:3000");

      // Send the custom header with the browser request.
      const result = await page.evaluate(
        async ({ url, version }) => {
          const response = await fetch(url, {
            headers: {
              "X-API-Version": version,
            },
          });

          return {
            status: response.status,
            body: await response.json(),
          };
        },
        {
          url: API_URL,
          version: scenario.version,
        }
      );

      expect(result.status).toBe(scenario.expectedStatus);

      if (scenario.expectedStatus === 400) {
        expect(result.body.error).toBe(
          "Unsupported API version"
        );
      } else {
        expect(result.body.results).toHaveLength(
          scenario.expectedCount
        );
      }

      console.log("HEADER MOCK TEST PASSED:", {
        version: scenario.version,
        status: result.status,
        transactionCount: result.body.results?.length ?? 0,
      });
    });
  }
});

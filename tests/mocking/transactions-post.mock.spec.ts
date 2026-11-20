
import { test, expect } from "@playwright/test";
import { mockCreateTransaction } from "../../mocks/handlers/transactions-post.mock";

const API_URL = "http://localhost:3001/transactions";

const scenarios = [
  {
    name: "valid transaction",
    body: {
      receiverId: "user-123",
      amount: 2500,
      description: "Payment for lunch",
    },
    expectedStatus: 201,
  },
  {
    name: "negative amount",
    body: {
      receiverId: "user-123",
      amount: -100,
      description: "Invalid payment",
    },
    expectedStatus: 400,
  },
  {
    name: "missing receiver",
    body: {
      amount: 2500,
      description: "Missing receiver",
    },
    expectedStatus: 400,
  },
  {
    name: "empty description",
    body: {
      receiverId: "user-123",
      amount: 2500,
      description: "",
    },
    expectedStatus: 400,
  },
];

test.describe("Dynamic POST transaction mocking", () => {
  for (const scenario of scenarios) {
    test(`should handle ${scenario.name}`, async ({ page }) => {
      await mockCreateTransaction(page);

      // Navigate to the frontend origin.
      await page.goto("http://localhost:3000");

      const responsePromise = page.waitForResponse(
        (response) =>
          response.url() === API_URL &&
          response.request().method() === "POST"
      );

      // Send the request from inside the browser.
      const fetchPromise = page.evaluate(
        async ({ url, body }) => {
          const response = await fetch(url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
          });

          return {
            status: response.status,
            body: await response.json(),
          };
        },
        {
          url: API_URL,
          body: scenario.body,
        }
      );

      const [networkResponse, result] = await Promise.all([
        responsePromise,
        fetchPromise,
      ]);

      expect(networkResponse.status()).toBe(
        scenario.expectedStatus
      );

      expect(result.status).toBe(scenario.expectedStatus);

      if (scenario.expectedStatus === 201) {
        expect(result.body.id).toBe("mock-transaction-001");
        expect(result.body.status).toBe("pending");
        expect(result.body.receiverId).toBe(
          scenario.body.receiverId
        );
        expect(result.body.amount).toBe(
          scenario.body.amount
        );
        expect(result.body.description).toBe(
          scenario.body.description
        );
      } else {
        expect(result.body.error).toBe(
          "Invalid transaction data"
        );
      }

      console.log("POST MOCK RESULT:", {
        scenario: scenario.name,
        status: result.status,
        body: result.body,
      });
    });
  }
});

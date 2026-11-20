
import type { Page } from "@playwright/test";
import { transactionScenarios } from "../data/transactions.scenarios";

export async function mockTransactionsByHeader(
  page: Page
): Promise<void> {
  const singleTransaction = transactionScenarios.find(
    (scenario) => scenario.name === "completed transaction"
  )!.transactions;

  const multipleTransactions = transactionScenarios.find(
    (scenario) => scenario.name === "multiple transactions"
  )!.transactions;

  await page.route(
    (url) =>
      url.origin === "http://localhost:3001" &&
      url.pathname === "/transactions/public",
    async (route) => {
      if (route.request().method() !== "GET") {
        await route.continue();
        return;
      }

      // Read the incoming request header.
      const apiVersion = route.request().headers()[
        "x-api-version"
      ];

      console.log("REQUEST API VERSION:", apiVersion);

      if (apiVersion !== "1" && apiVersion !== "2") {
        await route.fulfill({
          status: 400,
          contentType: "application/json",
          headers: {
            "access-control-allow-origin":
              "http://localhost:3000",
          },
          body: JSON.stringify({
            error: "Unsupported API version",
          }),
        });
        return;
      }

      const transactions =
        apiVersion === "1"
          ? singleTransaction
          : multipleTransactions;

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: {
          "access-control-allow-origin":
            "http://localhost:3000",
        },
        body: JSON.stringify({
          pageData: {
            page: 1,
            limit: 10,
            hasNextPages: false,
            totalPages: 1,
          },
          results: transactions,
        }),
      });
    }
  );
}

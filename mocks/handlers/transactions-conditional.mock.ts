
import type { Page } from "@playwright/test";
import { transactionScenarios } from "../data/transactions.scenarios";

export type TransactionStatusFilter =
  | "complete"
  | "pending"
  | "all";

export interface ConditionalMockTracker {
  getCallCount(): number;
  getRequestedStatuses(): string[];
}

export async function mockConditionalPublicTransactions(
  page: Page
): Promise<ConditionalMockTracker> {
  let callCount = 0;
  const requestedStatuses: string[] = [];

  const allTransactions = transactionScenarios
    .find((scenario) => scenario.name === "multiple transactions")!
    .transactions;

  const completedTransaction = transactionScenarios
    .find((scenario) => scenario.name === "completed transaction")!
    .transactions[0];

  const pendingTransaction = transactionScenarios
    .find((scenario) => scenario.name === "pending transaction")!
    .transactions[0];

  await page.route(
    (url) =>
      url.origin === "http://localhost:3001" &&
      url.pathname === "/transactions/public",
    async (route) => {
      if (route.request().method() !== "GET") {
        await route.continue();
        return;
      }

      callCount++;

      const requestUrl = new URL(route.request().url());

      const status = requestUrl.searchParams.get("status") ?? "all";

      requestedStatuses.push(status);

      let transactions;

      switch (status) {
        case "complete":
          transactions = [completedTransaction];
          break;

        case "pending":
          transactions = [pendingTransaction];
          break;

        case "all":
          transactions = allTransactions;
          break;

        default:
          await route.fulfill({
            status: 400,
            contentType: "application/json",
            body: JSON.stringify({
              error: `Unsupported status: ${status}`,
            }),
          });
          return;
      }

      console.log("CONDITIONAL MOCK:", {
        status,
        transactionCount: transactions.length,
      });

    await route.fulfill({
    status: 200,
    contentType: "application/json",
    headers: {
        "access-control-allow-origin": "http://localhost:3000",
        "access-control-expose-headers":
        "x-mock-source, x-mock-filter",
        "x-mock-source": "playwright-conditional",
        "x-mock-filter": status,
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

  return {
    getCallCount: () => callCount,
    getRequestedStatuses: () => [...requestedStatuses],
  };
}

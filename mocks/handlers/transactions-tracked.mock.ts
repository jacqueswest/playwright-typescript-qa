
import type { Page } from "@playwright/test";
import { emptyTransactionsResponse } from "../data/transactions.mock-data";

export interface MockTracker {
  getCallCount(): number;
  getRequestedUrls(): string[];
}

export async function mockTrackedPublicTransactions(
  page: Page
): Promise<MockTracker> {
  let callCount = 0;
  const requestedUrls: string[] = [];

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
      requestedUrls.push(route.request().url());

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: {
          "x-mock-source": "playwright-tracked",
        },
        body: JSON.stringify(emptyTransactionsResponse),
      });
    }
  );

  return {
    getCallCount: () => callCount,
    getRequestedUrls: () => [...requestedUrls],
  };
}

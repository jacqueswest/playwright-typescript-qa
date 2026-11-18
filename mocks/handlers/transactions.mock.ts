
import type { Page } from "@playwright/test";
import {
  emptyTransactionsResponse,
} from "../data/transactions.mock-data";

export async function mockEmptyPublicTransactions(
  page: Page
): Promise<void> {
    await page.route(
    (url) =>
        url.origin === "http://localhost:3001" &&
        url.pathname === "/transactions/public",
    async (route) => {
        if (route.request().method() !== "GET") {
        await route.continue();
        return;
        }

        console.log("MOCK: Returning empty public transactions");

        await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(emptyTransactionsResponse),
        });
    }
    );
}

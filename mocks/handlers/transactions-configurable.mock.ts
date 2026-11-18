
import type { Page } from "@playwright/test";

interface MockResponseOptions {
  status: number;
  body: unknown;
  headers?: Record<string, string>;
}

export async function mockPublicTransactions(
  page: Page,
  options: MockResponseOptions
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

      console.log("MOCK: Public transactions", {
        status: options.status,
      });

      await route.fulfill({
        status: options.status,
        contentType: "application/json",
        headers: options.headers,
        body: JSON.stringify(options.body),
      });
    }
  );
}

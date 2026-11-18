
import type { Page } from "@playwright/test";

export interface DelayTracker {
  getCallCount(): number;
}

export async function mockDelayedPublicTransactions(
  page: Page,
  delayMs: number = 5000
): Promise<DelayTracker> {
  let callCount = 0;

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

      // Fetch the actual backend response.
      const response = await route.fetch();

      console.log(`DELAYING TRANSACTIONS BY ${delayMs}ms`);

      // Hold the response before delivering it to the browser.
      await new Promise<void>((resolve) =>
        setTimeout(resolve, delayMs)
      );

      await route.fulfill({
        response,
        headers: {
          ...response.headers(),
          "x-mock-source": "playwright-delayed",
        },
      });
    }
  );

  return {
    getCallCount: () => callCount,
  };
}

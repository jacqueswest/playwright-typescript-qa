
import type { Page } from "@playwright/test";

export interface TimeoutTracker {
  getCallCount(): number;
}

export async function mockPublicTransactionsTimeout(
  page: Page,
  delayMs: number = 10000
): Promise<TimeoutTracker> {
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

      console.log("SIMULATING SLOW REQUEST:", {
        url: route.request().url(),
        delayMs,
      });

      // Hold the request before sending it to the backend.
      await new Promise<void>((resolve) =>
        setTimeout(resolve, delayMs)
      );

      // Continue the original request after the delay.
      try {
        await route.continue();
      } catch (error) {
        console.log(
          "Request could not continue:",
          String(error)
        );
      }
    }
  );

  return {
    getCallCount: () => callCount,
  };
}

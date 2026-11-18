
import type { Page } from "@playwright/test";

export interface NetworkFailureTracker {
  getCallCount(): number;
  getRequestedUrls(): string[];
}

export async function mockPublicTransactionsNetworkFailure(
  page: Page
): Promise<NetworkFailureTracker> {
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

      console.log("NETWORK FAILURE:", {
        method: route.request().method(),
        url: route.request().url(),
        attempt: callCount,
      });

      // Simulate a failed network request.
      await route.abort("failed");
    }
  );

  return {
    getCallCount: () => callCount,
    getRequestedUrls: () => [...requestedUrls],
  };
}

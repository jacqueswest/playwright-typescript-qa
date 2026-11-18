
import type { Page } from "@playwright/test";

export interface IntermittentFailureTracker {
  getCallCount(): number;
  getFailedCount(): number;
  getSuccessCount(): number;
}

export async function mockIntermittentPublicTransactions(
  page: Page,
  recoveryDelayMs: number = 3000
): Promise<IntermittentFailureTracker> {
  let callCount = 0;
  let failedCount = 0;
  let successCount = 0;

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

      if (callCount === 1) {
        failedCount++;

        console.log("NETWORK FAILURE:", {
          attempt: callCount,
          error: "net::ERR_FAILED",
        });

        await route.abort("failed");
        return;
      }

      console.log("RECOVERY REQUEST RECEIVED:", {
        attempt: callCount,
        delayMs: recoveryDelayMs,
      });

      // Delay the subsequent request before forwarding it.
      await new Promise<void>((resolve) =>
        setTimeout(resolve, recoveryDelayMs)
      );

      await route.continue();
      successCount++;

      console.log("RECOVERY REQUEST FORWARDED:", {
        attempt: callCount,
      });
    }
  );

  return {
    getCallCount: () => callCount,
    getFailedCount: () => failedCount,
    getSuccessCount: () => successCount,
  };
}

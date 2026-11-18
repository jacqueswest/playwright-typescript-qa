
import type { Page, Route } from "@playwright/test";

export type NetworkMockMode =
  | "abort"
  | "delay"
  | "fail-once";

export interface NetworkMockOptions {
  url: string;
  method?: string;
  mode: NetworkMockMode;
  delayMs?: number;
  errorCode?: "failed" | "timedout" | "internetdisconnected";
}

export interface NetworkMockTracker {
  getCallCount(): number;
  getFailedCount(): number;
  getForwardedCount(): number;
}

export async function mockNetwork(
  page: Page,
  options: NetworkMockOptions
): Promise<NetworkMockTracker> {
  let callCount = 0;
  let failedCount = 0;
  let forwardedCount = 0;

  const method = options.method ?? "GET";
  const delayMs = options.delayMs ?? 0;
  const errorCode = options.errorCode ?? "failed";

  await page.route(options.url, async (route: Route) => {
    if (route.request().method() !== method) {
      await route.continue();
      return;
    }

    callCount++;

    console.log("NETWORK MOCK:", {
      mode: options.mode,
      attempt: callCount,
      url: route.request().url(),
    });

    if (options.mode === "abort") {
      failedCount++;
      await route.abort(errorCode);
      return;
    }

    if (options.mode === "fail-once" && callCount === 1) {
      failedCount++;
      await route.abort(errorCode);
      return;
    }

    if (delayMs > 0) {
      await new Promise<void>((resolve) =>
        setTimeout(resolve, delayMs)
      );
    }

    await route.continue();
    forwardedCount++;
  });

  return {
    getCallCount: () => callCount,
    getFailedCount: () => failedCount,
    getForwardedCount: () => forwardedCount,
  };
}

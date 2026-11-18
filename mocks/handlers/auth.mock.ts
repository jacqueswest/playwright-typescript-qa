
import type { Page } from "@playwright/test";

const LOGIN_ENDPOINT = "http://localhost:3001/login";

export async function mockLoginServiceUnavailable(
  page: Page
): Promise<void> {
  await page.route(LOGIN_ENDPOINT, async (route) => {
    if (route.request().method() !== "POST") {
      await route.continue();
      return;
    }

    await route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({
        error: "Authentication service temporarily unavailable",
      }),
    });
  });
}


import { test, expect } from "@playwright/test";

test.describe("Login API Mocking", () => {
  test("should handle authentication service unavailable", async ({
    page,
  }) => {
    const username = process.env.RWA_USERNAME;
    const password = process.env.RWA_PASSWORD;

    if (!username || !password) {
      throw new Error("RWA credentials are not configured");
    }

    let interceptedRequests = 0;

    // Register the mock before the application makes its request.
    await page.route("**/login", async (route) => {
      if (route.request().method() !== "POST") {
        await route.continue();
        return;
      }

      interceptedRequests++;

      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({
          error: "Authentication service temporarily unavailable",
        }),
      });
    });

    await page.goto("http://localhost:3000");

    const responsePromise = page.waitForResponse(
      (response) =>
        response.url() === "http://localhost:3001/login" &&
        response.request().method() === "POST"
    );

    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password").fill(password);

    await page.getByRole("button", {
      name: /Sign In/i,
    }).click();

    const response = await responsePromise;

    // Verify that the mock was used.
    expect(interceptedRequests).toBe(1);
    expect(response.status()).toBe(503);

    console.log("Mocked login response:", {
      url: response.url(),
      status: response.status(),
      interceptedRequests,
    });

    // Inspect the UI before adding a specific error assertion.
    console.log(
      "Visible page text:",
      (await page.locator("body").innerText()).slice(0, 1500)
    );
  });
});

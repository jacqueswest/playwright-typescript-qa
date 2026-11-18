
import { test, expect } from "@playwright/test";
import { mockTrackedPublicTransactions } from "../../mocks/handlers/transactions-tracked.mock";

async function login(page: import("@playwright/test").Page) {
  const username = process.env.RWA_USERNAME;
  const password = process.env.RWA_PASSWORD;

  if (!username || !password) {
    throw new Error("RWA credentials are not configured");
  }

  await page.goto("http://localhost:3000");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", {
    name: "Sign In",
    exact: true,
  }).click();
}

test.describe("Transaction mock verification and isolation", () => {
  test("should intercept and track public transaction requests", async ({
    page,
  }) => {
    const tracker = await mockTrackedPublicTransactions(page);

    const responsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === "/transactions/public" &&
        response.request().method() === "GET"
    );

    await login(page);

    const response = await responsePromise;

    expect(response.status()).toBe(200);
    expect(response.headers()["x-mock-source"]).toBe(
      "playwright-tracked"
    );

    expect(tracker.getCallCount()).toBeGreaterThan(0);

    for (const url of tracker.getRequestedUrls()) {
      expect(new URL(url).pathname).toBe("/transactions/public");
    }

    await expect(
      page.getByTestId("empty-list-header")
    ).toContainText("No Transactions");
  });

  test("should use the real backend when no mock is registered", async ({
    page,
  }) => {
    const responsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === "/transactions/public" &&
        response.request().method() === "GET"
    );

    await login(page);

    const response = await responsePromise;

    expect([200, 304]).toContain(response.status());

    expect(response.headers()["x-mock-source"]).toBeUndefined();

    console.log("REAL BACKEND RESPONSE:", response.status());
  });
});

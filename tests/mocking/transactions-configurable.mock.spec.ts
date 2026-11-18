
import { test, expect } from "@playwright/test";
import { mockPublicTransactions } from "../../mocks/handlers/transactions-configurable.mock";
import { emptyTransactionsResponse } from "../../mocks/data/transactions.mock-data";

const scenarios = [
  {
    name: "empty transactions",
    status: 200,
    body: emptyTransactionsResponse,
  },
  {
    name: "internal server error",
    status: 500,
    body: { error: "Internal Server Error" },
  },
  {
    name: "service unavailable",
    status: 503,
    body: { error: "Service Unavailable" },
  },
];

for (const scenario of scenarios) {
  test(`should handle ${scenario.name}`, async ({ page }) => {
    const username = process.env.RWA_USERNAME;
    const password = process.env.RWA_PASSWORD;

    if (!username || !password) {
      throw new Error("RWA credentials are not configured");
    }

    await mockPublicTransactions(page, {
      status: scenario.status,
      body: scenario.body,
      headers: {
        "x-mock-source": "playwright",
      },
    });

    await page.goto("http://localhost:3000");

    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password").fill(password);

    const responsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === "/transactions/public" &&
        response.request().method() === "GET"
    );

    await page.getByRole("button", {
      name: "Sign In",
      exact: true,
    }).click();

    const response = await responsePromise;

    expect(response.status()).toBe(scenario.status);

    expect(response.headers()["x-mock-source"]).toBe("playwright");

    expect(await response.json()).toEqual(scenario.body);

    console.log("SCENARIO PASSED:", {
      name: scenario.name,
      status: response.status(),
    });

    // Characterization test: document the application's current behavior.
    // HTTP 500 and 503 currently display the same empty state as HTTP 200.
    await expect(
    page.getByTestId("empty-list-header")
    ).toContainText("No Transactions");

    await expect(
    page.getByTestId(
        "transaction-list-empty-create-transaction-button"
    )
    ).toBeVisible();

    console.log("FRONTEND BEHAVIOR:", {
    scenario: scenario.name,
    httpStatus: response.status(),
    emptyStateDisplayed: true,
    });
  });
}

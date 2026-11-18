
import { test, expect } from "@playwright/test";
import { mockPublicTransactions } from "../../mocks/handlers/transactions-configurable.mock";
import { transactionScenarios } from "../../mocks/data/transactions.scenarios";

test.describe("Data-driven transaction mocking", () => {
  // Outer loop: create one Playwright test per scenario
  for (const scenario of transactionScenarios) {
    test(`should display ${scenario.name}`, async ({ page }) => {
      const username = process.env.RWA_USERNAME;
      const password = process.env.RWA_PASSWORD;

      if (!username || !password) {
        throw new Error("RWA credentials are not configured");
      }

      await mockPublicTransactions(page, {
        status: 200,
        body: scenario.response,
      });

      await page.goto("http://localhost:3000");

      await page.getByLabel("Username").fill(username);
      await page.getByLabel("Password").fill(password);

      const responsePromise = page.waitForResponse(
        (response) =>
          new URL(response.url()).pathname ===
            "/transactions/public" &&
          response.request().method() === "GET"
      );

      await page.getByRole("button", {
        name: "Sign In",
        exact: true,
      }).click();

      const response = await responsePromise;

      expect(response.status()).toBe(200);

      const body = await response.json();

      expect(body.results).toHaveLength(
        scenario.transactions.length
      );

      // Inner loop: validate every transaction in this scenario
      for (const transaction of scenario.transactions) {
        // Verify transaction description
        await expect(
          page.getByText(transaction.description, {
            exact: true,
          })
        ).toBeVisible();

        // Locate the transaction amount by ID
        const amountLocator = page.getByTestId(
          `transaction-amount-${transaction.id}`
        );

        await expect(amountLocator).toBeVisible();

        const actualAmount = (
          await amountLocator.textContent()
        )?.trim();

        // Validate currency formatting
        expect(actualAmount).toMatch(/^-?\$[\d,]+\.\d{2}$/);

        // Convert displayed currency to numeric value
        const displayedAmount = Number(
          actualAmount!.replace(/[$,]/g, "")
        );

        // Verify amount matches the API value in cents
        expect(Math.abs(displayedAmount)).toBe(
          transaction.amount / 100
        );

        console.log("TRANSACTION VALIDATED:", {
          id: transaction.id,
          description: transaction.description,
          apiAmount: transaction.amount,
          displayedAmount: actualAmount,
        });
      }

      console.log("SCENARIO PASSED:", {
        name: scenario.name,
        transactionCount: scenario.transactions.length,
      });
    });
  }
});

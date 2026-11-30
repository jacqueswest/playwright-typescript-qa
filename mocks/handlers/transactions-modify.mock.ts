
import type { Page } from "@playwright/test";

export const MOCK_DESCRIPTION =
  "MOCKED: Playwright transaction validation";

export async function mockModifiedPublicTransactions(
  page: Page
): Promise<void> {
  await page.route(
    (url) =>
      url.origin === "http://localhost:3001" &&
      url.pathname === "/transactions/public",
    async (route) => {
      if (route.request().method() !== "GET") {
        await route.continue();
        return;
      }

      // Retrieve the actual backend response.
      const response = await route.fetch();

      if (!response.ok()) {
        await route.fulfill({ response });
        return;
      }

      const body = await response.json();

      if (!Array.isArray(body.results) || body.results.length === 0) {
        await route.fulfill({ response });
        return;
      }

      const originalTransactions = structuredClone(body.results);

      // Preserve all original fields except the ones we modify.
      body.results[0] = {
        ...body.results[0],
        description: MOCK_DESCRIPTION,
        amount: 99999,
      };

      // Verify the number of transactions has not changed
      if (body.results.length !== originalTransactions.length) {
        throw new Error("Transaction count changed unexpectedly");
      }

      // Verify all remaining transactions are unchanged
      for (let i = 1; i < body.results.length; i++) {
        if (
          JSON.stringify(body.results[i]) !==
          JSON.stringify(originalTransactions[i])
        ) {
          throw new Error(`Transaction at index ${i} was modified`);
        }
      }

      // Verify only the intended fields changed in the first transaction
      const expectedFirstTransaction = {
        ...originalTransactions[0],
        description: MOCK_DESCRIPTION,
        amount: 99999,
      };

      if (
        JSON.stringify(body.results[0]) !==
        JSON.stringify(expectedFirstTransaction)
      ) {
        throw new Error("Unexpected changes to the first transaction");
      }

      console.log("MODIFIED TRANSACTION:", {
        id: body.results[0].id,
        description: body.results[0].description,
        amount: body.results[0].amount,
      });

      await route.fulfill({
        response,
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(body),
      });
    }
  );
}

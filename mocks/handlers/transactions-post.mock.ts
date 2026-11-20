
import type { Page } from "@playwright/test";

interface CreateTransactionRequest {
  receiverId?: unknown;
  amount?: unknown;
  description?: unknown;
}

export async function mockCreateTransaction(
  page: Page
): Promise<void> {
  await page.route(
    (url) =>
      url.origin === "http://localhost:3001" &&
      url.pathname === "/transactions",
    async (route) => {
      const request = route.request();

      if (request.method() !== "POST") {
        await route.continue();
        return;
      }

      let body: CreateTransactionRequest;

      try {
        body = request.postDataJSON();
      } catch {
        await route.fulfill({
          status: 400,
          contentType: "application/json",
          body: JSON.stringify({
            error: "Invalid JSON request body",
          }),
        });
        return;
      }

      const { receiverId, amount, description } = body;

      console.log("POST REQUEST BODY:", body);

      const valid =
        typeof receiverId === "string" &&
        receiverId.trim().length > 0 &&
        typeof amount === "number" &&
        Number.isFinite(amount) &&
        amount > 0 &&
        typeof description === "string" &&
        description.trim().length > 0;

      if (!valid) {
        await route.fulfill({
          status: 400,
          contentType: "application/json",
          body: JSON.stringify({
            error: "Invalid transaction data",
          }),
        });
        return;
      }

      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          id: "mock-transaction-001",
          receiverId,
          amount,
          description,
          status: "pending",
        }),
      });
    }
  );
}

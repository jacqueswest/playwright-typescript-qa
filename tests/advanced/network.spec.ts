import fixtures = require("../../fixtures/test-fixtures");

const { test, expect } = fixtures;

test("should display a mocked API response", async ({ page }) => {
  await page.route("https://example.test/api/products", async route => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: {
                "access-control-allow-origin": "*",
               },
      body: JSON.stringify({
        products: [
          { id: 1, name: "Playwright Laptop" },
          { id: 2, name: "QA Keyboard" },
        ],
      }),
    });
  });

  await page.goto("about:blank");

  await page.setContent(`
    <button id="load">Load Products</button>
    <ul id="products"></ul>
    <script>
      document.querySelector("#load").addEventListener("click", async () => {
        const response = await fetch("https://example.test/api/products");
        const data = await response.json();

        document.querySelector("#products").innerHTML =
          data.products.map(p => "<li>" + p.name + "</li>").join("");
      });
    </script>
  `);

  await page.getByRole("button", { name: "Load Products" }).click();

  await expect(page.getByText("Playwright Laptop")).toBeVisible();
  await expect(page.getByText("QA Keyboard")).toBeVisible();
});


test("should handle an API server error", async ({ page }) => {
  await page.route("**/api/products", async route => {
    await route.fulfill({
      status: 500,
      contentType: "application/json",
      headers: {
        "access-control-allow-origin": "*",
      },
      body: JSON.stringify({ error: "Server unavailable" }),
    });
  });

  await page.goto("about:blank");

  await page.setContent(`
    <button id="load">Load</button>
    <div id="message"></div>
    <script>
      document.querySelector("#load").onclick = async () => {
        try {
          const response = await fetch("https://example.test/api/products");
          if (!response.ok) throw new Error("Request failed");
          document.querySelector("#message").textContent = "Success";
        } catch {
          document.querySelector("#message").textContent =
            "Unable to load products";
        }
      };
    </script>
  `);

  await page.getByRole("button", { name: "Load" }).click();

  await expect(
    page.getByText("Unable to load products")
  ).toBeVisible();

  await expect(
    page.getByText("Success")
  ).toHaveCount(0);
});
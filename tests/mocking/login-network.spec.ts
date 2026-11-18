
import { test, expect } from "@playwright/test";

test.describe("Real World App - Network Inspection", () => {
  test("should capture a real login API response", async ({ page }) => {
    const username = process.env.RWA_USERNAME;
    const password = process.env.RWA_PASSWORD;

    if (!username || !password) {
      throw new Error(
        "Set RWA_USERNAME and RWA_PASSWORD before running this test."
      );
    }

    await page.goto("http://localhost:3000");

    // Observe the actual authentication response.
    const loginResponsePromise = page.waitForResponse(
      (response) =>
        response.url() === "http://localhost:3001/login" &&
        response.request().method() === "POST"
    );

    // Perform a real login through the UI.
    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password").fill(password);

    await page.getByRole("button", {
      name: /Sign In/i,
    }).click();

    const loginResponse = await loginResponsePromise;
    const responseBody = await loginResponse.json();

    // Log only safe diagnostic information.
    console.log("Login API response:", {
      url: loginResponse.url(),
      method: loginResponse.request().method(),
      status: loginResponse.status(),
      userId: responseBody.user?.id,
      username: responseBody.user?.username,
      hasPasswordField:
        Object.prototype.hasOwnProperty.call(
          responseBody.user ?? {},
          "password"
        ),
    });

    expect(loginResponse.status()).toBe(200);

    expect(responseBody).toHaveProperty("user");

    expect(responseBody.user).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        username: username,
      })
    );
  });
});

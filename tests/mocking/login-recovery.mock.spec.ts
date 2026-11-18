
import { test, expect } from "@playwright/test";

test.describe("Login API Mocking - Recovery", () => {
  test("should recover after temporary authentication failure", async ({
    page,
  }) => {
    const username = process.env.RWA_USERNAME;
    const password = process.env.RWA_PASSWORD;

    if (!username || !password) {
      throw new Error("RWA credentials are not configured");
    }

    let loginAttempts = 0;

    // --------------------------------------------------
    // Network diagnostics
    // --------------------------------------------------

    page.on("request", (request) => {
      if (request.url() === "http://localhost:3001/login") {
        console.log("REQUEST:", {
          method: request.method(),
          url: request.url(),
        });
      }
    });

    page.on("response", (response) => {
      if (response.url() === "http://localhost:3001/login") {
        console.log("RESPONSE:", {
          status: response.status(),
          url: response.url(),
        });
      }
    });

    page.on("requestfailed", (request) => {
      if (request.url() === "http://localhost:3001/login") {
        console.log("REQUEST FAILED:", {
          url: request.url(),
          failure: request.failure()?.errorText,
        });
      }
    });

    // --------------------------------------------------
    // Mock first login attempt only
    // --------------------------------------------------

    await page.route("http://localhost:3001/login", async (route) => {
      if (route.request().method() !== "POST") {
        await route.continue();
        return;
      }

      loginAttempts++;

      if (loginAttempts === 1) {
        console.log("MOCK: Returning HTTP 503");

        await route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({
            error: "Authentication service temporarily unavailable",
          }),
        });
      } else {
        console.log("REAL API: Forwarding login request");
        await route.continue();
      }
    });

    // --------------------------------------------------
    // Open real application
    // --------------------------------------------------

    await page.goto("http://localhost:3000");

    const usernameField = page.getByLabel("Username");
    const passwordField = page.getByLabel("Password");
    const signInButton = page.getByRole("button", {
      name: /Sign In/i,
    });

    // --------------------------------------------------
    // First attempt: mocked HTTP 503
    // --------------------------------------------------

    await usernameField.fill(username);
    await passwordField.fill(password);

    const firstResponsePromise = page.waitForResponse(
      (response) =>
        response.url() === "http://localhost:3001/login" &&
        response.request().method() === "POST"
    );

    await signInButton.click();

    const firstResponse = await firstResponsePromise;

    expect(firstResponse.status()).toBe(503);
    expect(loginAttempts).toBe(1);

    // Verify currently observed application behavior.
    await expect(
      page.getByText("Username or password is invalid")
    ).toBeVisible();

    console.log("FIRST ATTEMPT:", {
      status: firstResponse.status(),
      loginAttempts,
    });

    // --------------------------------------------------
    // Inspect form state after failure
    // --------------------------------------------------

    console.log("BEFORE RETRY:", {
      buttonVisible: await signInButton.isVisible(),
      buttonEnabled: await signInButton.isEnabled(),
      usernameEmpty: (await usernameField.inputValue()) === "",
      passwordEmpty: (await passwordField.inputValue()) === "",
    });

    // --------------------------------------------------
    // Second attempt: real backend
    // --------------------------------------------------

    // The application clears the fields after failure.
    // Re-enter credentials before retrying.
    await usernameField.fill(username);
    await passwordField.fill(password);

    await expect(signInButton).toBeEnabled();

    const retryResponsePromise = page.waitForResponse(
      (response) =>
        response.url() === "http://localhost:3001/login" &&
        response.request().method() === "POST"
    );

    await signInButton.click();

    const retryResponse = await retryResponsePromise;

    expect(retryResponse.status()).toBe(200);
    expect(loginAttempts).toBe(2);

    // Verify authentication completed successfully.
    await expect(signInButton).not.toBeVisible();

    console.log("RECOVERY RESULT:", {
      firstAttemptStatus: firstResponse.status(),
      retryStatus: retryResponse.status(),
      totalLoginAttempts: loginAttempts,
      recovered: retryResponse.status() === 200,
    });
  });
});

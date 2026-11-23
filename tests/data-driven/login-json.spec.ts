import fixtures = require("../../fixtures/test-fixtures");
import loginCases = require("../../test-data/login-cases.json");

const { test, expect } = fixtures;

interface LoginCase {
  name: string;
  username: string;
  password: string;
  expectedError: string;
}

const cases: LoginCase[] = loginCases;

test.describe("JSON-driven login regression", () => {
  for (const data of cases) {
    test(`should reject ${data.name}`, async ({ loginPage }) => {
      await loginPage.navigate();

      await loginPage.login(data.username, data.password);

      await expect(loginPage.errorMessage).toContainText(
        data.expectedError
      );
    });
  }
});
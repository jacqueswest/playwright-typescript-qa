import fixtures = require("../../fixtures/test-fixtures");
import fs = require("node:fs");
import path = require("node:path");
import csv = require("csv-parse/sync");

const { test, expect } = fixtures;

interface LoginCase {
  name: string;
  username: string;
  password: string;
  expectedError: string;
}

const csvPath = path.resolve("test-data/login-cases.csv");

const cases: LoginCase[] = csv.parse(
  fs.readFileSync(csvPath, "utf-8"),
  {
    columns: true,
    skip_empty_lines: true,
    bom: true,
  }
);

test.describe("CSV-driven login regression", () => {
  for (const data of cases) {
    test(`CSV: ${data.name}`, async ({ loginPage }) => {
      await loginPage.navigate();

      await loginPage.login(data.username, data.password);

      await expect(loginPage.errorMessage).toContainText(
        data.expectedError
      );
    });
  }
});
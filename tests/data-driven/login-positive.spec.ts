import fixtures = require("../../fixtures/test-fixtures");

const { test, expect } = fixtures;

interface ValidUser {
  name: string;
  username: string;
  password: string;
}

const users: ValidUser[] = [
  {
    name: "standard user",
    username: "standard_user",
    password: "secret_sauce",
  },
  {
    name: "problem user",
    username: "problem_user",
    password: "secret_sauce",
  },
];

test.describe("Valid user login regression", () => {
  for (const user of users) {
    test(`should authenticate ${user.name}`, async ({
      page,
      loginPage,
    }) => {
      await loginPage.navigate();

      await loginPage.login(user.username, user.password);

      await expect(page).toHaveURL(/inventory\.html/);

      await expect(
        page.getByTestId("inventory-container")
      ).toBeVisible();
    });
  }
});
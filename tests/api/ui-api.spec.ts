import fixtures = require("../../fixtures/test-fixtures");

const { test, expect } = fixtures;

test("should validate API and UI functionality", async ({
  page,
  loginPage,
  postsApi,
}) => {
  // API verification
  const response = await postsApi.getPost(1);

  expect(response.status()).toBe(200);

  const post = await response.json();

  expect(post.id).toBe(1);

  // Independent UI verification
  await loginPage.navigate();

  await loginPage.login("standard_user", "secret_sauce");

  await expect(page).toHaveURL(/inventory\.html/);
});
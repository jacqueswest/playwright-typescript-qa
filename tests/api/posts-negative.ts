import fixtures = require("../../fixtures/test-fixtures");

const { test, expect } = fixtures;

test.describe("Posts API negative testing", () => {

  test("should return 404 for a missing post", async ({ postsApi }) => {
    const response = await postsApi.getPost(999999);

    expect(response.status()).toBe(404);
  });

  test("should return an array of posts", async ({ postsApi }) => {
    const response = await postsApi.getAllPosts();

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
  });

});
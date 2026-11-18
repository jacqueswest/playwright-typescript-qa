import fixtures = require("../../fixtures/test-fixtures");
import headerUtils = require("../../src/utils/responseHeaders");
import headerRules = require("../../src/data/headerRules");

const { test, expect } = fixtures;
const { validateResponseHeaders } = headerUtils;
const { jsonResponseHeaders } = headerRules;

test.describe("Posts API client", () => {

  test("should retrieve a post", async ({ postsApi }) => {
    const response = await postsApi.getPost(1);

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.id).toBe(1);
    expect(body.userId).toBe(1);
  });

  test("should create a post", async ({ postsApi }) => {
    const payload = {
      userId: 1,
      title: "Automated API Test",
      body: "Created using Playwright",
    };

    const response = await postsApi.createPost(payload);

    expect(response.status()).toBe(201);

    const body = await response.json();

    expect(body).toMatchObject(payload);
    expect(body.id).toEqual(expect.any(Number));
  });

  test("should retrieve all posts", async ({ postsApi }) => {
    const response = await postsApi.getAllPosts();

    expect(response.status()).toBe(200);

    const posts: unknown = await response.json();

    expect(Array.isArray(posts)).toBe(true);
    if (!Array.isArray(posts)) {
        throw new Error("Expected an array");
    }
    expect(posts.length).toBeGreaterThan(0);

    for (const post of posts) {
      expect(post).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          userId: expect.any(Number),
          title: expect.any(String),
          body: expect.any(String),
        })
      );
    }

    const ids = posts.map((post) => post.id);
    const duplicateIds = [
      ...new Set(ids.filter((id, index) => ids.indexOf(id) !== index)),
    ];

    expect(
      duplicateIds,
      `Expected unique post IDs; duplicates found: ${duplicateIds.join(", ")}`
    ).toEqual([]);
  });


test("GET - validate response headers", async ({ postsApi }) => {
  const response = await postsApi.getPost(1);

  expect(response.status()).toBe(200);

  const headers = response.headers();

  // Validate Content-Type is present
  expect(headers).toHaveProperty("content-type");

  // Validate response media type
  expect(headers["content-type"]).toMatch(/^application\/json\b/i);

  // Validate Content-Length, if provided
  if (headers["content-length"]) {
    const contentLength = Number(headers["content-length"]);

    expect(Number.isInteger(contentLength)).toBe(true);
    expect(contentLength).toBeGreaterThan(0);
  }

  // Validate Cache-Control, if provided
  if (headers["cache-control"]) {
    expect(headers["cache-control"].length).toBeGreaterThan(0);
  }
});

test("GET - validate response headers using validateResponseHeaders", async ({ postsApi }) => {

  const response = await postsApi.getPost(1);

  validateResponseHeaders(response, {
    status: 200,
    headers: {
      "Content-Type": {
        contains: "application/json",
      },

      "Content-Length": {
        pattern: /^\d+$/,
        required: false,
      },

      "Cache-Control": {
        contains: "max-age",
        required: false,
      },
    },
  });

});

test("POST - validate creation response headers", async ({ postsApi }) => {

  const payload = {
    userId: 1,
    title: "Header Validation Test",
    body: "Created using Playwright",
  };

  const response = await postsApi.createPost(payload);

  validateResponseHeaders(response, {
    status: 201,
    headers: {
      "Content-Type": {
        contains: "application/json",
      },
    },
  });

  const body = await response.json();

  expect(body).toMatchObject(payload);
  expect(body.id).toEqual(expect.any(Number));

});

test("GET - validate standard JSON response headers", async ({
  postsApi,
}) => {
  const response = await postsApi.getPost(1);

  validateResponseHeaders(response, {
    status: 200,
    headers: jsonResponseHeaders,
  });
});

});
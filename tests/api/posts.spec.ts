import { test, expect } from "@playwright/test";

test("GET - retrieve post by ID", async ({ request }) => {
  const response = await request.get(
    "https://jsonplaceholder.typicode.com/posts/1"
  );

  expect(response.status()).toBe(200);
  expect(response.ok()).toBeTruthy();

  const body = await response.json();

  expect(body).toMatchObject({
    userId: 1,
    id: 1,
  });

  expect(body.title).toEqual(expect.any(String));
  expect(body.body).toEqual(expect.any(String));
});


test("POST - create a new post", async ({ request }) => {
  const payload = {
    title: "Playwright API Testing",
    body: "Week 6 automation exercise",
    userId: 1,
  };

  const response = await request.post(
    "https://jsonplaceholder.typicode.com/posts",
    {
      data: payload,
    }
  );

  expect(response.status()).toBe(201);

  const body = await response.json();

  expect(body).toMatchObject(payload);
  expect(body.id).toEqual(expect.any(Number));
});

test("GET - validate response content type", async ({ request }) => {
  const response = await request.get(
    "https://jsonplaceholder.typicode.com/posts/1"
  );

  expect(response.status()).toBe(200);

  const contentType = response.headers()["content-type"];

  expect(contentType).toContain("application/json");
});

test("PUT - replace a post", async ({ request }) => {
  const response = await request.put(
    "https://jsonplaceholder.typicode.com/posts/1",
    {
      data: {
        id: 1,
        userId: 1,
        title: "Updated title",
        body: "Updated body",
      },
    }
  );

  expect(response.status()).toBe(200);

  const body = await response.json();

  expect(body.title).toBe("Updated title");
});

test("PATCH - update a post title", async ({ request }) => {
  const response = await request.patch(
    "https://jsonplaceholder.typicode.com/posts/1",
    {
      data: {
        title: "Patched title",
      },
    }
  );

  expect(response.status()).toBe(200);

  const body = await response.json();

  expect(body.title).toBe("Patched title");
});

test("DELETE - remove a post", async ({ request }) => {
  const response = await request.delete(
    "https://jsonplaceholder.typicode.com/posts/1"
  );

  expect(response.status()).toBe(200);
});
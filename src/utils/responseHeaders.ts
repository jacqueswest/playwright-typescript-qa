import { expect } from "@playwright/test";

type APIResponse = import("@playwright/test").APIResponse;

type HeaderExpectation = {
  value?: string;
  contains?: string;
  pattern?: RegExp;
  required?: boolean;
};

type HeaderRules = Record<
  string,
  string | HeaderExpectation
>;

type ResponseValidationOptions = {
  status?: number;
  headers: HeaderRules;
};

function validateResponseHeaders(
  response: APIResponse,
  options: ResponseValidationOptions
): void {

  // Validate HTTP status if provided
  if (options.status !== undefined) {
    expect(
      response.status(),
      "Unexpected HTTP response status"
    ).toBe(options.status);
  }

  const responseHeaders = response.headers();

  for (const [headerName, rule] of Object.entries(options.headers)) {

    // HTTP header names are case-insensitive
    const normalizedName = headerName.toLowerCase();

    const actualValue = responseHeaders[normalizedName];

    const expectation: HeaderExpectation =
      typeof rule === "string"
        ? { value: rule }
        : rule;

    const required = expectation.required ?? true;

    // Check whether header exists
    if (actualValue === undefined) {
      if (required) {
        expect(
          actualValue !== undefined,
          `Missing required response header: ${headerName}`
        ).toBe(true);
      }

      continue;
    }

    // Validate exact header value
    if (expectation.value !== undefined) {
      expect(
        actualValue,
        `Incorrect value for header: ${headerName}`
      ).toBe(expectation.value);
    }

    // Validate partial header value
    if (expectation.contains !== undefined) {
      expect(
        actualValue,
        `Header ${headerName} does not contain expected value`
      ).toContain(expectation.contains);
    }

    // Validate header using regular expression
    if (expectation.pattern !== undefined) {
      expect(
        actualValue,
        `Header ${headerName} does not match expected pattern`
      ).toMatch(expectation.pattern);
    }
  }
}

export = { validateResponseHeaders };
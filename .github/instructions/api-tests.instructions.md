---
description: "Engineering standards for Playwright API testing, API clients and response validation."
applyTo: "api/**/*.ts,tests/api/**/*.ts,src/utils/responseHeaders.ts,src/data/headerRules.ts"
---

# API Automation Instructions

## 1. Framework Architecture

- Use Playwright APIRequestContext for API testing.
- Reuse existing API clients and fixtures.
- Inspect existing API coverage before adding tests.
- Keep HTTP request construction within API clients
  where appropriate.
- Keep business assertions within test specifications.
- Follow existing CommonJS-compatible TypeScript conventions.
- Do not introduce additional HTTP libraries without approval.

## 2. API Contracts

- Base expected behaviour on approved API documentation,
  OpenAPI specifications or confirmed requirements.
- Do not invent endpoints, payload fields or status codes.
- Distinguish observed responses from contractual behaviour.
- Identify missing or ambiguous requirements.

## 3. Request Validation

- Use the correct HTTP method and endpoint.
- Use typed request payloads where appropriate.
- Reuse existing request data and utilities.
- Include relevant authentication and request headers.
- Do not hardcode credentials or tokens.

## 4. Response Validation

- Validate the expected HTTP status code.
- Validate required response headers.
- Validate relevant response body fields and data types.
- Validate business rules defined by the API contract.
- Reuse validateResponseHeaders() where appropriate.
- Reuse existing response header rules.
- Do not assume that a successful status code proves
  that the response is correct.

## 5. Negative Testing

Where supported by the API contract, consider:

- Missing required fields.
- Invalid data types.
- Invalid resource identifiers.
- Boundary values.
- Unauthorised access.
- Forbidden operations.
- Unsupported HTTP methods.
- Malformed request payloads.

Isolate individual failure conditions where possible.

Do not invent unsupported validation requirements.

## 6. Test Data Management

- Use independent test data.
- Avoid dependencies between test cases.
- Clean up created resources when supported and authorised.
- Do not modify production data.
- Do not assume that mocked API services persist changes.

## 7. Type Safety

- Define appropriate request and response interfaces.
- Avoid unnecessary use of any.
- Do not treat TypeScript type assertions as runtime
  response validation.
- Validate actual response structures when required.

## 8. Security

- Never expose authentication tokens or credentials.
- Do not log sensitive request or response content.
- Use approved environment configuration.
- Do not perform destructive API operations without approval.

## 9. Failure Diagnostics

- Report the HTTP method and endpoint.
- Report the expected and actual status codes.
- Report relevant sanitised response information.
- Distinguish API defects from test data,
  authentication and environment failures.
- Do not weaken assertions to make tests pass.

## 10. Verification

- Verify TypeScript compilation when authorised.
- Execute the smallest relevant API regression suite.
- Report actual execution results.
- Distinguish static analysis from runtime verification.
- Identify any verification steps that were not performed.

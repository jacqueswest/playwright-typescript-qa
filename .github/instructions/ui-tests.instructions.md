---
description: "Engineering standards for Playwright UI automation and Page Object Models."
applyTo: "pages/**/*.ts,tests/login.spec.ts,tests/navigate.spec.ts,tests/data-driven/**/*.ts,tests/advanced/**/*.ts,tests/mocking/**/*.ts"
---

# UI Automation Instructions

## 1. Framework Architecture

- Reuse existing Page Object Models and fixtures.
- Inspect existing UI tests before adding new coverage.
- Keep browser interaction logic within Page Objects
  where appropriate.
- Keep business assertions within test specifications.
- Do not create duplicate Page Objects or fixtures.
- Follow existing CommonJS-compatible TypeScript conventions.

## 2. Locator Strategy

- Prefer stable, verified locators.
- Use getByTestId() with the configured data-test attribute
  where supported by the application.
- Use getByRole(), getByLabel() and getByPlaceholder()
  when appropriate and verified.
- Reuse existing Page Object locators.
- Use Playwright MCP to inspect unfamiliar elements
  when authorised.
- Verify locator uniqueness where practical.
- Never invent selectors or accessible names.
- Avoid brittle XPath and positional selectors.

## 3. Browser Synchronisation

- Use Playwright web-first assertions.
- Rely on Playwright actionability checks.
- Use condition-based waiting.
- Do not use waitForTimeout() as a synchronisation strategy.
- Register response, popup and download listeners before
  triggering the associated action.
- Avoid unnecessary explicit waits.

## 4. Test Isolation

- Each test must be independently executable.
- Do not depend on another test's execution order.
- Use independent browser contexts.
- Use saved authentication state only when appropriate.
- Do not use authenticated storage state for tests
  that require an unauthenticated session.

## 5. Assertions

- Assert meaningful user-facing outcomes.
- Verify relevant validation messages.
- Verify navigation when navigation is part of the requirement.
- Do not introduce assertions based on undocumented behaviour.
- Do not weaken assertions to make failing tests pass.

## 6. Data-Driven Testing

- Reuse existing typed test data.
- Extend existing datasets before creating new datasets.
- Isolate individual failure conditions.
- Avoid duplicating equivalent JSON and CSV scenarios.
- Use descriptive scenario names.

## 7. Network Mocking

- Reuse existing mocking handlers and utilities.
- Register routes before the triggering request.
- Match the intended HTTP method and endpoint.
- Preserve response structures required by the application.
- Verify that the intended interception occurred.
- Distinguish mocked behaviour from real backend behaviour.
- Do not mock the functionality that the test is intended
  to validate.

## 8. Cross-Browser Compatibility

- Support Chromium, Firefox and WebKit where applicable.
- Avoid browser-specific assumptions.
- Investigate browser-specific failures before introducing
  conditional logic.
- Do not skip a browser without justification and approval.

## 9. Failure Diagnostics

- Inspect traces, screenshots and console diagnostics
  when available and authorised.
- Distinguish application defects from automation defects.
- Do not automatically repair a test when the application
  behaviour is incorrect.
- Report evidence supporting proposed changes.

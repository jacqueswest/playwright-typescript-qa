# QA Automation Framework Instructions

## 1. Project Context

This repository contains a Playwright TypeScript QA automation
framework designed for maintainability, scalability and
cross-browser regression testing.

The framework supports:

- UI automation
- API automation
- Data-driven testing
- Network interception and mocking
- Cross-browser testing
- Authentication state management
- AI-assisted exploratory testing

Playwright Test is the deterministic test execution engine.
AI tools assist with analysis, planning, generation and review.

Automated regression tests must remain executable without
requiring an LLM or MCP server.

## 2. Technology Standards

- Use TypeScript with appropriate type definitions.
- Follow the existing CommonJS-compatible module conventions.
- Prefer typed import assignments when using require syntax.
- Avoid unnecessary use of any.
- Follow existing repository naming conventions.
- Do not introduce dependencies without approval.
- Do not change project configuration without approval.

## 3. Framework Architecture

- Reuse existing Page Object Models.
- Reuse existing Playwright fixtures.
- Reuse existing API clients.
- Reuse existing test data and utility functions.
- Inspect existing implementations before creating new ones.
- Do not create duplicate Page Object Models or fixtures.
- Keep application interaction logic separate from test logic.
- Keep environment configuration separate from test implementation.

## 4. Test Design Standards

- Analyse existing coverage before proposing new tests.
- Avoid unnecessary duplicate regression coverage.
- Prioritise scenarios according to business risk.
- Include positive, negative and boundary scenarios where relevant.
- Maintain test independence and isolation.
- Base expected results on approved requirements.
- Distinguish observed behaviour from documented requirements.
- Do not invent business rules or acceptance criteria.

## 5. Locator Standards

- Inspect the actual application before recommending new locators.
- Prefer stable, verified locators.
- Use the configured data-test attribute where appropriate.
- Reuse existing Page Object Model locators.
- Avoid brittle XPath and deeply nested CSS selectors.
- Do not invent element IDs, attributes or accessible names.
- Verify locator uniqueness where possible.

## 6. Assertion Standards

- Use Playwright web-first assertions for UI verification.
- Assert meaningful business outcomes.
- Do not rely only on successful navigation or element visibility
  when additional business assertions are required.
- Do not remove or weaken assertions to make failing tests pass.
- Avoid arbitrary fixed delays.
- Use condition-based waiting.

## 7. AI-Assisted Testing Standards

- Distinguish verified facts from assumptions.
- Use Playwright MCP for live application discovery when available.
- Report actual tool results and supporting evidence.
- Do not claim that a test passed unless it was executed successfully.
- Distinguish static source analysis from runtime verification.
- Do not classify suspected defects as confirmed without evidence.
- Report uncertainty when evidence is incomplete.
- Obtain approval before implementing proposed changes.

## 8. Security and Tool Permissions

- Never expose credentials, tokens or authentication state.
- Do not inspect secret files unless explicitly authorised.
- Use only the tools necessary for the requested task.
- Respect task-specific tool restrictions.
- Do not execute destructive commands.
- Do not commit or push changes without approval.
- Do not modify unrelated files.

## 9. Failure Investigation

Before modifying a failing test, determine whether the failure
is caused by:

- An application defect
- A test implementation defect
- A test data issue
- An environment issue
- A configuration issue
- A timing or synchronisation issue

Do not automatically assume that the automated test is incorrect.

Do not skip failing tests or suppress errors without approval.

## 10. Quality Verification

Before recommending implementation changes as complete:

- Review the modified files.
- Verify TypeScript compilation.
- Execute relevant automated tests.
- Inspect actual test results.
- Report failures and outstanding uncertainties.
- Identify any verification steps that were not performed.

Only perform these actions when authorised.

## 11. Change Management

- Keep changes focused on the requested task.
- Preserve existing working functionality.
- Explain architectural decisions.
- Report created and modified files.
- Obtain human approval before implementation.
- Never claim that unexecuted verification steps succeeded.

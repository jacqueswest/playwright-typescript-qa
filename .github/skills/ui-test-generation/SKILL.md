---
name: ui-test-generation
description: >
  Plan and implement maintainable Playwright TypeScript UI
  regression tests from approved requirements or reviewed
  coverage gaps. Use when generating new UI tests or extending
  existing Page Objects, fixtures and data-driven scenarios.
---

# UI Test Generation

## Purpose

Generate reliable and maintainable Playwright UI automation
that integrates with the existing framework.

## Required Inputs

- Approved requirement or coverage gap.
- Test objective.
- Expected application behaviour.
- Relevant test data.
- Existing framework architecture.

Do not implement assertions for unresolved requirements.

## Procedure

### 1. Review Applicable Instructions

- Apply repository-wide instructions.
- Apply relevant UI-specific instructions.
- Apply API-specific instructions if API interactions
  are required.

### 2. Analyse Existing Coverage

- Inspect relevant automated tests.
- Inspect existing Page Objects and fixtures.
- Inspect existing datasets and utilities.
- Identify overlapping coverage.
- Confirm that the proposed test adds meaningful value.

Use the coverage-gap-analysis skill when a more detailed
coverage assessment is required.

### 3. Verify Application Behaviour

When live application discovery is necessary and authorised:

- Use Playwright MCP.
- Inspect relevant application controls.
- Verify new locators against actual application elements.
- Verify locator uniqueness where practical.
- Record actual behaviour and supporting evidence.

Use the application-discovery skill for detailed exploration.

Observed behaviour must not replace approved requirements.

### 4. Prepare an Implementation Plan

Identify:

- Test scenarios.
- Expected outcomes and their requirement sources.
- Existing Page Objects and fixtures to reuse.
- Existing datasets to extend.
- Required new locators or methods.
- Files to create or modify.
- Test isolation requirements.
- Relevant browser projects.
- Verification commands.

Request human approval before implementation.

### 5. Implement Approved Changes

After approval:

- Use TypeScript.
- Follow existing CommonJS-compatible module conventions.
- Reuse existing fixtures and Page Objects.
- Keep business assertions within test specifications.
- Use stable, verified locators.
- Use Playwright web-first assertions.
- Avoid arbitrary fixed delays.
- Maintain test independence.
- Use descriptive test names.
- Avoid unrelated changes.

Do not introduce dependencies without approval.

### 6. Verify Implementation

When authorised:

- Review the modified files.
- Run TypeScript compilation.
- Execute the smallest relevant test suite.
- Verify applicable cross-browser execution.
- Inspect actual test results.
- Investigate failures before changing implementation.

Do not remove assertions, skip tests or weaken expected
results to make the suite pass.

### 7. Report Results

Provide:

- Implemented scenarios and associated requirement or GAP IDs.
- Created and modified files.
- Reused framework components.
- New locators and verification evidence.
- Compilation results.
- Test execution results.
- Failures and outstanding uncertainties.
- Verification steps not performed.

## Quality Checks

- Every test has an approved objective.
- Assertions have a confirmed basis.
- Existing framework components are reused.
- Tests are independently executable.
- New locators are supported by evidence.
- No unnecessary duplicate coverage is introduced.
- Tests run without requiring an LLM or MCP server.

## Restrictions

- Do not implement changes without approval.
- Do not invent requirements, selectors or test results.
- Do not modify unrelated tests.
- Do not expose secrets.
- Do not execute destructive operations.
- Do not commit or push without approval.

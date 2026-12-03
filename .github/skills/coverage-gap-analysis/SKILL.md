---
name: coverage-gap-analysis
description: >
  Analyse existing automated test coverage against approved
  requirements or exploratory application findings. Use when
  identifying missing regression scenarios, duplicate tests,
  assertion weaknesses or risk-based coverage improvements.
---

# Coverage Gap Analysis

## Purpose

Identify meaningful gaps in the existing automation framework
without introducing unnecessary duplicate tests.

## Required Inputs

- Feature or functionality under analysis.
- Existing automation repository.
- Approved requirements, when available.
- Exploratory findings, when available.

If requirements are unavailable, explicitly identify
specification-dependent recommendations.

## Procedure

### 1. Inspect Framework Architecture

Identify relevant:

- Test specifications.
- Page Object Models.
- Fixtures.
- API clients.
- Test data.
- Validation utilities.
- Mocking utilities.
- Playwright configuration.

Inspect existing implementations before recommending changes.

### 2. Establish Scenario Inventory

- Identify scenarios from approved requirements.
- Review available exploratory testing evidence.
- Assign unique scenario identifiers where needed.
- Distinguish required behaviour from observed behaviour.
- Identify positive, negative and boundary conditions.

### 3. Map Existing Coverage

For each scenario, inspect:

- Existing test name.
- File path.
- Test data.
- Actions performed.
- Assertions.
- Relevant configuration and browser projects.

Classify each scenario as:

- Fully covered.
- Partially covered.
- Not covered.
- Unable to determine.

Fully covered means the relevant scenario and assertions
are present in the inspected source.

Static coverage does not establish runtime success.

### 4. Identify Coverage Gaps

Investigate:

- Missing positive scenarios.
- Missing negative scenarios.
- Missing boundary conditions.
- Unisolated failure factors.
- Incomplete assertions.
- Missing recovery scenarios.
- Access-control scenarios.
- Duplicate or overlapping coverage.

Do not assume overlapping tests are unnecessary.
Consider their execution purpose and unique assertions.

### 5. Prioritise Gaps

Assign unique GAP identifiers.

Classify priority as:

- High: critical business functionality, access control,
  data integrity or significant regression risk.
- Medium: important functional behaviour and recovery.
- Low: lower-risk variations and supplementary coverage.

Explain the basis for each priority.

Mark priorities as provisional when requirements or
business impact are not confirmed.

### 6. Recommend Implementation

- Reuse existing Page Objects and fixtures.
- Reuse existing API clients and validation utilities.
- Extend existing datasets where appropriate.
- Avoid creating duplicate framework components.
- Recommend the smallest maintainable implementation.
- Identify required changes and dependencies.
- Identify requirements requiring confirmation.

### 7. Request Human Review

Present recommendations for approval before implementation.

Do not generate or modify automated tests as part of
coverage analysis unless separately authorised.

## Output Format

Provide:

1. Existing framework architecture.
2. Scenario-to-test traceability matrix.
3. Coverage classification summary.
4. Identified gaps and unique GAP identifiers.
5. Risk-based priorities and rationale.
6. Recommended framework integration.
7. Duplicate coverage observations.
8. Requirements requiring clarification.
9. Static and runtime verification limitations.

For each coverage classification, include actual file paths,
test names, relevant data and assertion evidence.

## Quality Checks

- Every coverage classification has supporting evidence.
- No existing tests or assertions have been invented.
- Static analysis is distinguished from runtime verification.
- Coverage percentages identify their scenario denominator.
- Recommendations do not introduce unnecessary duplication.
- Proposed assertions have a documented or approved basis.

## Restrictions

- Perform read-only repository analysis by default.
- Do not inspect secrets or saved authentication state.
- Do not execute tests without authorisation.
- Do not modify repository files without approval.
- Do not invent requirements or coverage results.

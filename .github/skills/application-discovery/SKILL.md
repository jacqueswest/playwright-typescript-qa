---
name: application-discovery
description: >
  Inspect a running web application using Playwright MCP.
  Use when discovering application functionality, inspecting
  DOM elements, verifying locators, investigating browser
  errors or performing exploratory functional testing.
---

# Application Discovery

## Purpose

Collect reliable evidence from a running application before
designing or implementing automated tests.

## Required Inputs

- Application URL.
- Feature or functionality to investigate.
- Testing objective.
- Approved requirements, when available.
- Authorised test data, when required.

If essential inputs are missing, request clarification.

## Procedure

### 1. Establish Scope

- Identify the feature under investigation.
- Confirm the permitted application interactions.
- Identify applicable requirements.
- Determine whether authentication is required.
- Do not access production systems without approval.

### 2. Establish Browser State

- Use the configured Playwright MCP server.
- Navigate to the application.
- Record the current URL and page title.
- Establish a known browser state.
- Use independent browser contexts where required.
- Verify isolation rather than assuming separate tabs
  provide independent contexts.

### 3. Inspect the Application

- Retrieve an accessibility snapshot.
- Identify relevant controls and visible content.
- Inspect actual DOM attributes where necessary.
- Identify relevant IDs, names, roles, placeholders
  and test-ID attributes.
- Verify selector uniqueness where practical.
- Distinguish verified selectors from candidates.

### 4. Perform Exploratory Testing

- Identify relevant positive and negative scenarios.
- Consider boundary conditions where appropriate.
- Execute scenarios within the approved scope.
- Capture actual application behaviour.
- Record navigation, validation messages and visible
  business outcomes.
- Maintain independent scenario state.

### 5. Investigate Diagnostics

- Retrieve relevant browser console messages.
- Identify new errors introduced during testing.
- Distinguish existing errors from scenario-specific errors.
- Do not assume every console error is a functional defect.

### 6. Evaluate Findings

- Compare observed behaviour with approved requirements.
- Distinguish observations from confirmed defects.
- Identify missing requirements and uncertainties.
- Recommend meaningful regression scenarios.

## Output Format

Provide:

1. Application and feature investigated.
2. Testing objective.
3. Browser state and isolation evidence.
4. Verified locator table.
5. Executed scenario table.
6. Expected behaviour and its source.
7. Actual behaviour and supporting evidence.
8. Console diagnostics.
9. Confirmed defects and suspected issues.
10. Recommended regression scenarios.
11. Limitations and outstanding uncertainties.
12. Tools invoked.

## Quality Checks

Before completing the report:

- Verify that findings are supported by actual tool results.
- Verify that locators were not invented.
- Verify that observed behaviour is not presented as an
  approved requirement.
- Verify that scenario isolation claims are supported.
- Report incomplete or unsuccessful operations.

## Restrictions

- Use Playwright MCP for browser interactions.
- Do not use unrelated web-fetching tools.
- Do not expose credentials or authentication state.
- Do not modify repository files without approval.
- Do not generate automated tests unless requested.
- Do not claim successful execution without evidence.
- Stop and report if required tools are unavailable.

## Artifact Management

- Treat repository analysis and browser discovery as
  read-only operations unless explicitly authorised.

- Do not provide output filenames to browser snapshot
  tools unless file creation has been approved.

- Prefer inline accessibility snapshot results.

- Do not explicitly create, modify, overwrite, delete
  or restore repository files during discovery.

- Do not invoke file-editing tools to clean up
  temporary browser artifacts without approval.

- Automatically generated MCP artifacts may be
  permitted when explicitly authorised and restricted
  to the configured artifact directory.

- Report any automatically generated artifacts.

- If a tool requires an unauthorised filesystem write,
  stop and request approval.

- Do not treat cleanup as a justification for an
  unauthorised file operation.

## Locator Evidence Classification

Classify each locator using one of the following:

- Candidate: identified from an accessibility snapshot
  or other preliminary evidence.

- DOM verified: the relevant attribute or accessible
  property was confirmed against the live application.

- Interaction verified: the locator was successfully
  used to interact with the intended element.

- Uniqueness verified: an explicit locator count
  confirmed exactly one intended match.

Report the evidence supporting each classification.

Do not claim uniqueness based solely on a successful
interaction.

## Scope Control

- Establish the scenario inventory before execution.
- Remain within the authorised feature scope.
- Do not expand into adjacent features without approval.
- Record unexecuted scenarios and explain why they
  were not completed.
- Distinguish continuous exploratory journeys from
  independently isolated test scenarios.
- Do not classify unexecuted scenarios as passed.
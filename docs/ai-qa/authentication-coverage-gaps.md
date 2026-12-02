# SauceDemo authentication coverage gap analysis

## Scope and method

This document statically compares the six exploratory scenarios AUTH-01
through AUTH-06 with repository source and data. It records test definitions,
inputs, and assertions that were inspected; it does not claim that the
automated tests were executed or passed.

## Existing authentication testing architecture

### Test runner and browser projects

- `package.json` exposes `npm test` as `playwright test`.
- `playwright.config.ts` points to `tests/`, matches `**/*.spec.ts`, enables
  `fullyParallel`, sets `data-test` as the test-ID attribute, and configures
  Chromium, Firefox, and WebKit projects.
- `config/environments.ts` selects a configured SauceDemo URL using
  `TEST_ENV` (default `qa`). The environment configuration was inspected as
  source; no environment values were read.

### Page Object and fixtures

- `pages/LoginPage.ts` provides `navigate()`, `login(username, password)`,
  Username and Password test-ID locators, the Login test-ID locator, an error
  locator, and a `currentPage` accessor.
- `fixtures/test-fixtures.ts` extends Playwright's `test` with `loginPage`,
  `inventoryPage`, `cartPage`, and `postsApi`.
- `pages/InventoryPage.ts` exposes the inventory container and a `logout()`
  method that opens the menu and selects the logout link.

### Relevant test suites and data

- `tests/login.spec.ts`: login-page visibility, positive authentication,
  and generic invalid-credential feedback.
- `tests/navigate.spec.ts`: logout UI check and both-fields-empty
  username-required validation.
- `tests/data-driven/login-positive.spec.ts`: positive account data held
  inline in a `ValidUser[]`.
- `tests/data-driven/login-json.spec.ts` and
  `tests/data-driven/login-csv.spec.ts`: negative tests generated from
  `test-data/login-cases.json` and `test-data/login-cases.csv`.
- `tests/advanced/auth.setup.spec.ts` creates a saved auth state, and
  `tests/advanced/auth-state.spec.ts` uses it for an authenticated inventory
  check. These tests are separate from the six interactive scenarios.
- Tests under `tests/mocking/` include login behavior for a separate local
  Real World App. They are not SauceDemo authentication coverage.

## Scenario-to-automation traceability

“Fully covered” means a matching scenario input and relevant automated
assertion exist in inspected source. “Partially covered” means related
behavior is asserted, but the exploratory input combination is not. These
classifications are static and do not represent runtime results.

| Exploratory scenario | Coverage | Existing test and test data | Relevant assertion and evidence |
|---|---|---|---|
| **AUTH-01 — Standard login** (`standard_user` / `secret_sauce`) | **Fully covered** | `tests/login.spec.ts` — `should login with valid credentials`; also `tests/data-driven/login-positive.spec.ts` — generated case `should authenticate standard user`. | Both use the matching credentials and assert an `inventory.html` URL. The direct test asserts `inventoryPage.inventoryContainer` visible; the data-driven test asserts `page.getByTestId("inventory-container")` visible. |
| **AUTH-02 — Known username, incorrect password** (`standard_user` / `not_the_demo_password`) | **Partially covered** | `tests/login.spec.ts` — `should display an error for invalid credentials` uses `invalid_user` / `wrong_password`. JSON data case `invalid username and password` and CSV case `invalid credentials` also use `invalid_user` / `wrong_password`. | The direct test checks that `loginPage.errorMessage` contains `Username and password do not match`. JSON and CSV tests check their expected error substring. None uses the exploratory combination of a known username and incorrect password. |
| **AUTH-03 — Unknown username, valid password** (`no_such_demo_user` / `secret_sauce`) | **Partially covered** | The same generic invalid-credentials test and JSON/CSV invalid-pair cases above. | They assert rejection for an invalid pair, but do not use an unknown username with the displayed valid demo password. |
| **AUTH-04 — Both fields empty** | **Fully covered** | `tests/navigate.spec.ts` — `should show a username-required error when username is empty`; it navigates and clicks Login without filling either field. | Asserts exact text `Epic sadface: Username is required`, matching the exploratory action and observed message. |
| **AUTH-05 — Password missing** (`standard_user` / empty) | **Fully covered** | `test-data/login-cases.json` and `test-data/login-cases.csv` both contain the matching username and blank password. Used by `tests/data-driven/login-json.spec.ts` — `should reject missing password` and `tests/data-driven/login-csv.spec.ts` — `CSV: missing password`. | Both assert the error contains the dataset's `Password is required` expected text. |
| **AUTH-06 — Locked-out user** (`locked_out_user` / `secret_sauce`) | **Fully covered** | `test-data/login-cases.json` and `test-data/login-cases.csv` both contain the matching credentials. Used by `tests/data-driven/login-json.spec.ts` — `should reject locked out account` and `tests/data-driven/login-csv.spec.ts` — `CSV: locked out`. | Both assert the error contains `Sorry, this user has been locked out.` |

## Identified gaps

The gaps below describe missing or incomplete coverage in the inspected
sources. A risk rating is a prioritization recommendation, not an assertion
that a defect exists.

| Gap ID | Priority | Gap and evidence | Suggested focus |
|---|---|---|---|
| **GAP-AUTH-01 — Protected-route enforcement** | **High, specification-dependent** | The inspected auth-state test checks inventory access with saved authentication. No inspected SauceDemo test verifies that a user without authenticated state is denied or redirected from direct `/inventory.html` navigation. | Confirm the intended unauthenticated route behavior, then cover direct inventory navigation without auth using the existing `page` and `LoginPage` fixtures. |
| **GAP-AUTH-02 — Post-logout access enforcement** | **High, specification-dependent** | `tests/navigate.spec.ts` — `should allow a logged-in user to logout` verifies the login button becomes visible after logout. It does not then navigate directly to `/inventory.html` and assert access is prevented or redirected. | Extend the existing logout flow, after confirming the product's expected protected-route behavior, to verify direct inventory access after logout. |
| **GAP-AUTH-03 — Isolated invalid-credential factors** | **Medium-high** | Existing invalid-credentials inputs invalidate both username and password. AUTH-02 (valid username/wrong password) and AUTH-03 (unknown username/valid password) are not individually represented. | Add the two distinct pairs to one chosen negative data-driven source and assert rejection feedback. |
| **GAP-AUTH-04 — Login recovery after an error** | **Medium** | No inspected SauceDemo authentication test submits invalid credentials, corrects the fields, and verifies a subsequent successful login. `LoginPage` exposes the error locator but no error-dismiss method. | If recovery is an intended user flow, build on the existing POM and verify correction and successful navigation. Add a dismiss locator only if dismissal behavior is in scope. |
| **GAP-AUTH-05 — Remaining displayed demo accounts** | **Medium, account-contract-dependent** | `tests/data-driven/login-positive.spec.ts` covers `standard_user` and `problem_user`; the other usernames displayed on the login page are not in that positive list. | Confirm which accounts are part of the supported authentication contract, then extend the existing positive data-driven cases where useful. |
| **GAP-AUTH-06 — Keyboard and input-edge behavior** | **Low / requires requirements** | No inspected SauceDemo test covers Enter-key submission, whitespace, or username case handling. | Define expected behavior first; then add only the cases that matter to supported user input. |

## Risk-based integration recommendations

1. **Address GAP-AUTH-01 and GAP-AUTH-02 first, conditionally on requirements.**
   Protected-route authorization after no login and after logout has high
   security and regression value. Confirm whether the intended behavior is a
   redirect, denial page, or another result before writing a strict
   assertion.
2. **Add GAP-AUTH-03 using existing negative data-driven infrastructure.**
   `LoginPage.login()` already accepts arbitrary username/password values,
   and both data-driven specs already assert the supplied `expectedError`.
   Add these cases to one canonical dataset rather than duplicating them
   across JSON and CSV.
3. **Cover GAP-AUTH-04 in the existing login suite if recovery is in scope.**
   Reuse the `loginPage` fixture and POM. Avoid another helper or duplicate
   login abstraction.
4. **For GAP-AUTH-05, extend the inline positive user list only for accounts
   with confirmed login expectations.** Continue asserting the inventory URL
   and container; separately define any account-specific behavior.
5. **Defer GAP-AUTH-06 until input behavior is specified.** Do not turn
   unspecified whitespace or case behavior into an assumed requirement.

No tests or implementation changes are proposed as completed work here.

## Duplicate coverage observations

- `test-data/login-cases.json` and `test-data/login-cases.csv` both define
  invalid-credentials, locked-out, and missing-password cases, and separate
  specs run both datasets. This means those negative cases have overlapping
  test coverage.
- The generic invalid-credentials scenario is also present in
  `tests/login.spec.ts`, overlapping with the dataset-driven invalid-pair
  checks.
- Do not add AUTH-02 and AUTH-03 to both data sources. Choose one canonical
  source for new negative cases, or retain dual-format tests only if testing
  both data-ingestion mechanisms is an intentional goal.
- AUTH-04 is currently a direct `navigate.spec.ts` test; the JSON missing
  username case is not identical because it supplies a password.

## Requirements to confirm

- What is the approved result when an unauthenticated user directly opens
  `/inventory.html`?
- What should happen when a logged-out user revisits a protected URL?
- Are exact validation-message strings contractual, or should tests assert
  only a stable error state?
- Which publicly listed demo accounts are in scope for positive
  authentication checks, and are any expected to show special behavior?
- Are whitespace, case sensitivity, Enter-key submission, and retry after
  rejection supported requirements?

## Static-analysis limitations

- Source and test-data files were inspected; the test suite was not run.
- No runtime coverage, pass/fail, or browser compatibility claim is made.
- Fully covered means matching test inputs and assertions were found, not
  that the tests passed on Chromium, Firefox, or WebKit.
- No environment values, secrets, or authentication-state file contents were
  read. Auth setup/state source references were inspected only.
- Exploratory observations are documented separately in
  `authentication-exploration.md`; they are not a substitute for approved
  expected behavior.

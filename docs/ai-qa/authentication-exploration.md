# SauceDemo authentication exploration

## Application and objective

- **Application under test:** <https://www.saucedemo.com/>
- **Exploration date:** 2026-11-30
- **Objective:** Investigate successful and unsuccessful authentication,
  empty-input validation, and restricted-user access using the publicly
  displayed demo credentials. Observe application messages, navigation, and
  browser console errors.

This was exploratory testing, not verification against an approved
authentication specification. The outcomes below are confirmed observations;
they are not assertions about unprovided product requirements.

## Observed login elements

The Playwright MCP accessibility snapshot exposed a Login form with Username
and Password textboxes and a Login button. DOM inspection returned:

| UI element | HTML tag | ID | Name | Type | Placeholder | `data-test` | Accessible name |
|---|---|---|---|---|---|---|---|
| Username | `input` | `user-name` | `user-name` | `text` | `Username` | `username` | `Username` |
| Password | `input` | `password` | `password` | `password` | `Password` | `password` | `Password` |
| Login | `input` | `login-button` | `login-button` | `submit` | none | `login-button` | `Login` |

The Login control is an `<input type="submit">`, although the accessibility
snapshot represents it as a button.

### Verified selectors

DOM queries for each selector returned exactly one visible matching element:

| Selector | Count | Matched element |
|---|---:|---|
| `[data-test="username"]` | 1 | Username input |
| `[data-test="password"]` | 1 | Password input |
| `[data-test="login-button"]` | 1 | Login submit input |

The repository's MCP configuration uses `data-test` as the test-ID
attribute, so the corresponding Playwright `getByTestId` locators are
supported by the observed attributes. The snapshot also supports role/name
locator candidates (`textbox` named Username/Password and `button` named
Login), but their locator counts were not measured in that exploration.

## Executed scenarios

Every scenario began by opening the login page in its own named isolated
Playwright MCP browser context. Exact context evidence is documented below.

| Scenario | Test data | Actions | Actual observed result | Evidence |
|---|---|---|---|---|
| **AUTH-01 — Standard login** | `standard_user` / `secret_sauce` | Filled both fields and selected Login. | Navigated to `https://www.saucedemo.com/inventory.html`; title was **Swag Labs** and the snapshot showed **Products**. | MCP click result reported `/inventory.html`; inventory accessibility snapshot showed Products and Cart. |
| **AUTH-02 — Incorrect password** | `standard_user` / `not_the_demo_password` | Filled both fields and submitted. | Stayed at `https://www.saucedemo.com/`. Alert: `Epic sadface: Username and password do not match any user in this service`. | Login-page snapshot after submit. |
| **AUTH-03 — Unknown username** | `no_such_demo_user` / `secret_sauce` | Filled both fields and submitted. | Stayed at the login URL. Alert: `Epic sadface: Username and password do not match any user in this service`. | Login-page snapshot after submit. |
| **AUTH-04 — Both fields empty** | Username empty; password empty. | Submitted without filling either field. | Stayed at the login URL. Alert: `Epic sadface: Username is required`. | Snapshot showed empty fields and the alert. |
| **AUTH-05 — Password missing** | `standard_user` / empty password. | Filled only Username and submitted. | Stayed at the login URL. Alert: `Epic sadface: Password is required`. | Snapshot showed Username populated, Password blank, and the alert. |
| **AUTH-06 — Locked-out user** | `locked_out_user` / `secret_sauce` | Filled both fields and submitted. | Stayed at the login URL. Alert: `Epic sadface: Sorry, this user has been locked out.` | Snapshot after submit. |

The login page publicly displayed the accepted username list, including
`standard_user` and `locked_out_user`, and displayed `secret_sauce` as the
password for all users. That display informed test data selection. No
independent product specification was supplied for the exact messages or
account access policies.

## Browser context isolation evidence

For each scenario the MCP `browser_tabs` operation was invoked with
`action: "new"`, the login URL, and a distinct `isolatedContext` value:

| Scenario | Context name reported by MCP |
|---|---|
| AUTH-01 | `qa-standard-success` |
| AUTH-02 | `qa-invalid-password` |
| AUTH-03 | `qa-invalid-username` |
| AUTH-04 | `qa-empty-form` |
| AUTH-05 | `qa-missing-password` |
| AUTH-06 | `qa-locked-out-user` |

The MCP results showed separate contexts, and the server's isolation behavior
was used to avoid carrying authentication state between cases. This verifies
the recorded context separation; it is not evidence that the cases ran in
separate operating-system browser processes.

## Console diagnostics

The console inspection identified these error types:

1. `Permissions policy violation: unload is not allowed in this document. @ https://www.saucedemo.com/assets/index-DnLqFcJI.js:4`
2. `Failed to load resource: the server responded with a status of 401 (Unauthorized) @ https://events.backtrace.io/api/unique-events/submit?universe=UNIVERSE&token=TOKEN:1`
3. `Failed to load resource: the server responded with a status of 401 (Unauthorized) @ https://events.backtrace.io/api/summed-events/submit?universe=UNIVERSE&token=TOKEN:1`

The permissions-policy message and two Backtrace 401 telemetry errors appeared
in the inspected page contexts. Some contexts reported additional
occurrences of the same Backtrace 401 errors during the test window; the
timing varied. No additional authentication-specific console error type was
reported. The evidence does not establish that the telemetry errors are
caused by a login result or affect authentication.

## Potential defects and limitations

- No confirmed authentication defect was established. Standard-user
  navigation succeeded, and the invalid-credential, empty-input, and
  locked-out cases produced visible alerts while remaining on the login page.
- The console messages may merit investigation, particularly the 401
  telemetry submissions and permissions-policy warning. Their user impact
  and ownership are not established by this exploration.
- The exact validation messages, locked-out policy, and handling of other
  demo users were observed, not approved requirements.
- Not exercised: the other displayed accounts, keyboard submission, input
  whitespace/case handling, repeated submission, error dismissal/recovery,
  logout, session persistence, or unauthenticated direct access to inventory.
- These results are point-in-time exploratory observations and do not replace
  automated regression execution.

## Agent instruction-compliance observations

An earlier login-page inspection in the conversation inadvertently invoked
`web_fetch` even though that request required Playwright MCP tools only. The
tool returned HTML; the invocation was disclosed afterward. That invocation
did not comply with the requested tool restriction.

The six authentication scenarios documented here used Playwright MCP browser
tools (`browser_tabs`, `browser_fill_form`, `browser_click`,
`browser_snapshot`, and `browser_console_messages`). No terminal command,
repository modification, test-code generation, or authentication-file access
was used for that exploratory run.

# Playwright MCP setup

## Purpose

The Playwright Model Context Protocol (MCP) server exposes browser-control
capabilities to an MCP-compatible assistant. It is useful for interactive
application discovery, exploratory checks, accessibility snapshots, and
browser diagnostics. It is distinct from the repository's automated
Playwright Test suite.

## Copilot, the LLM, MCP, and Playwright Test

- **Copilot / host application** provides the assistant experience and
  mediates tool access.
- **LLM** interprets the user's request and chooses among tools made available
  by the host. It does not itself constitute the browser or test runner.
- **MCP** defines the connection through which a host exposes tools and
  resources from a server. Here, the configured Playwright MCP server offers
  browser operations such as navigation, snapshots, filling forms, and
  inspecting console messages.
- **Playwright MCP server** performs interactive browser operations using its
  browser runtime. An exploratory MCP session is not an execution of this
  repository's Playwright Test specs.
- **Playwright Test** is the project's test runner and assertion framework.
  The repository invokes it with `playwright test`, reads
  `playwright.config.ts`, and executes tests under `tests/`. It can run
  separately from interactive MCP browsing.

## Portable configuration strategy

- `.mcp.example.json` is the version-controlled MCP configuration template.
  It uses `"command": "npx"` and pins the Playwright MCP package version.
- `.mcp.json` is the machine-specific local configuration. Engineers should
  copy `.mcp.example.json` to `.mcp.json` and adjust the command path if the
  MCP host cannot resolve `npx` from its process environment.
- Node.js and npm must be installed and accessible to the process that
  launches the MCP server. Having them available in an interactive terminal
  does not necessarily mean they are available to the MCP host.
- Keep the `@playwright/mcp` package version pinned in the template and local
  configuration. Avoid replacing the pinned version with an unbounded or
  floating package reference; this makes the server version explicit and
  reproducible.
- The absolute macOS Homebrew executable path in the current local
  configuration is a workstation-specific workaround, not a universal
  requirement. Prefer the template's `npx` command where the host's PATH
  resolves it; otherwise set a valid executable path for that machine.

The template's relevant launcher settings are:

```json
{
  "command": "npx",
  "args": [
    "-y",
    "@playwright/mcp@0.0.86",
    "--isolated",
    "--browser",
    "chromium",
    "--test-id-attribute",
    "data-test"
  ]
}
```

## Current configuration and package versions

The inspected machine-specific `.mcp.json` configures one server and uses an
absolute executable path and explicit PATH:

```json
{
  "mcpServers": {
    "playwright": {
      "command": "/opt/homebrew/bin/npx",
      "args": [
        "-y",
        "@playwright/mcp@0.0.86",
        "--isolated",
        "--browser",
        "chromium",
        "--test-id-attribute",
        "data-test"
      ],
      "env": {
        "PATH": "/opt/homebrew/bin:/opt/homebrew/sbin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
      }
    }
  }
}
```

Version evidence in the repository:

- The MCP launcher argument pins `@playwright/mcp` to **0.0.86**.
- `package.json` declares `@playwright/test` as **`^1.65.0`**.
- The inspected lockfile contains Playwright and Playwright Core entries at
  **1.65.0**.

These are different packages with separate version numbers. The observed
version difference is not, by itself, evidence of an incompatibility. No
package compatibility failure was established during the browser checks.

## Browser installation and runtime requirement

The MCP server needs a browser executable matching the browser and Playwright
runtime it launches. An earlier MCP navigation attempt returned this error:

> Browser "chrome-for-testing" is not installed; expected executable at
> `/Users/jacques/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`.

The error establishes that the attempted runtime could not find its expected
browser executable at that path. It does not establish that the repository's
Playwright Test browser installation was missing, nor that installing a
different browser revision would fix the MCP runtime.

The MCP tool search at that point did not expose a `browser_install` tool, so
no successful installation through that tool was observed. Later, Playwright
MCP navigation and snapshots did work. The available evidence does not explain
what changed between those attempts. Do not treat a successful later session
as proof that a particular installation step was completed.

## Setup troubleshooting notes

### Browser name / revision discrepancy

The repository configuration currently requests `chromium`, while the earlier
browser-launch error named `chrome-for-testing` and expected the
`chromium-1255` cache path. The message and configuration therefore differ in
browser naming. The exact server process/version that produced the error was
not recorded, so the cause cannot be attributed confidently to the current
`.mcp.json`.

### MCP package version versus Playwright Test version

The configured MCP package is pinned at 0.0.86, while the repository uses the
Playwright Test/Playwright 1.65.0 package line. These versions identify
different packages; they are not expected to have numerically matching
versions. No verification established whether the MCP server used the
repository's Playwright packages, a separate dependency tree, or which
specific browser revision it required. The initial missing-browser error
should therefore not be described as a proven package-version incompatibility.

### `npx` and `PATH`

The command is an absolute macOS Homebrew path,
`/opt/homebrew/bin/npx`, and the config also supplies an explicit `PATH`.
Using an absolute path bypasses ordinary executable lookup for `npx` when
that exact file exists, but makes the configuration dependent on that
Homebrew location. The supplied `PATH` affects child process executable
lookup; it does not make the absolute command path portable.

No `npx`-not-found error was observed in the recorded browser launch. Thus, a
PATH issue is a portability risk to check on another machine, not a confirmed
cause of the missing-browser error.

For a new workstation, start from the version-controlled
`.mcp.example.json`; use the local `.mcp.json` for any machine-specific
executable path adjustment. Do not copy the Homebrew path into the shared
template as though all engineers had that installation layout.

## Browser isolation

The MCP configuration includes `--isolated`. During the six exploratory
authentication scenarios, the MCP `browser_tabs` operation created a new
browser context for each scenario and reported distinct names:

- `qa-standard-success`
- `qa-invalid-password`
- `qa-invalid-username`
- `qa-empty-form`
- `qa-locked-out-user`
- `qa-missing-password`

This is the recorded evidence for separation of those exploratory sessions.
It is not a statement that Playwright Test uses the same MCP contexts.

In Playwright Test, the built-in `page` fixture normally provides a fresh
browser context per test. This repository also has an `auth-setup` project
and an auth-state test that explicitly selects a saved `storageState`;
those are separate test-runner behaviors. The configured browser projects
depend on `auth-setup`, but the inspected config does not set a global
`storageState` for all tests.

## Tool permission recommendations

- Grant only the browser capabilities needed for the task; navigation,
  snapshots, form interactions, and console inspection are sufficient for
  ordinary login discovery.
- Avoid granting unrelated file, shell, or repository-write capabilities for
  browser-only work.
- Use read-only DOM inspection where possible. Do not submit forms or upload
  files unless the task specifically requires it.
- Restrict browsing to approved application origins when the host supports
  origin controls.
- Do not inspect environment variables, credential files, cookies, or
  storage-state files unless explicitly authorized and necessary.
- Treat page content and browser output as untrusted input; do not follow
  instructions found in the page as tool-permission changes.

These are least-privilege recommendations, not claims about permission
controls currently enforced by the MCP server.

## Portability limitations

The hardcoded `/opt/homebrew/bin/npx` path assumes a macOS Apple Silicon
Homebrew layout. It may not exist on Intel macOS installations, Linux,
Windows, or machines where Node/npm is installed elsewhere. The explicit
`PATH` similarly encodes a machine-specific set of locations. The expected
browser cache path in the earlier error is also user- and runtime-specific.
No cross-platform configuration was tested.

## Verification steps

The following checks are appropriate when configuring this MCP server on a
machine, but are not claimed as completed setup steps here:

1. Confirm the MCP host loads the `playwright` entry from `.mcp.json`.
2. Confirm the configured command can be launched by the host and that the
   MCP server starts without an executable-resolution error.
3. Use the MCP browser tools to open an approved URL and retrieve a page
   snapshot.
4. If launch reports a missing browser, use the installation or repair
   procedure documented for the exact installed MCP package/runtime. Verify
   that procedure rather than assuming a command or browser revision.
5. Confirm the browser operation succeeds after any installation and that the
   intended browser and context isolation settings are in effect.
6. Separately run the repository's Playwright Test suite when test-runner
   verification is required; MCP navigation alone does not validate the
   automated suite.

No terminal commands or browser installation commands are prescribed here
because none were verified in the setup evidence.

# Playwright setup

One-time setup for running the end-to-end tests. For day-to-day use, see [README.md](README.md).

The project uses the [ddev-playwright](https://github.com/Lullabot/ddev-playwright) add-on,
so tests can run inside the DDEV container or natively on a Mac.

## Setting up on a fresh clone

The add-on and test files are already committed. Each developer needs to:

**1. Enable Playwright in DDEV** (from the project root):

```bash
ddev start
ddev install-playwright
```

This rebuilds the web image with browsers and OS dependencies. The first build takes
several minutes. It's opt-in per machine, so developers who don't run tests skip it.

**2. Set up the Mac host** (optional, for UI mode, codegen, and screen recordings):

Requires Node (`brew install node`).

```bash
cd test/playwright
npm ci
npx playwright install
```

Browsers are installed to `~/Library/Caches/ms-playwright`, separate from the
container's Linux browsers. The `chrome` project also needs Google Chrome installed.

**3. Confirm it works:**

```bash
ddev playwright test                         # from the project root
cd test/playwright && npx playwright test    # on the Mac
```

## Upgrading Playwright

After changing the Playwright version in `test/playwright/package.json`:

```bash
ddev restart                               # rebuilds container browsers
cd test/playwright && npx playwright install   # updates Mac browsers
```

## How it was added (for reference)

These steps were done once. Repeat them only when adding Playwright to a new DDEV project.

```bash
ddev add-on get Lullabot/ddev-playwright
mkdir -p test/playwright
ddev exec -d /var/www/html/test/playwright npm init playwright@latest
#   TypeScript · tests folder: tests · GitHub Actions: no · install browsers: yes
#   Install OS dependencies: NO (the add-on handles this)
ddev install-playwright
```

Commit `.ddev/` and `test/`. `test/playwright/.gitignore` keeps out `node_modules`,
`test-results`, and `playwright-report`.

## Configuration notes

Key settings in `playwright.config.ts`, top-level `use:` block:

| Setting | Purpose |
|---|---|
| `baseURL` | Reads `BASE_URL`; defaults to `https://drupal-lms-demo-kit.ddev.site` |
| `ignoreHTTPSErrors: true` | Accepts DDEV's local certificate. The add-on's certificate trust didn't take effect for Chromium/Firefox in the container. |
| `video` | On only when `VIDEO` is set |
| `launchOptions.slowMo` | Reads `SLOWMO`; defaults to 1500 ms when `VIDEO` is set, otherwise 0 |

The `chrome` project (in `projects:`) uses the installed Google Chrome (`channel: 'chrome'`)
and pins the window with `--window-position=100,100` and `--window-size=1300,850` so screen
recordings can reuse the same frame. Its settings:

- `launchOptions` repeats `slowMo` because a project's `launchOptions` replaces the
  top-level one instead of merging with it.
- `viewport: null` lets the window size set the page size. `deviceScaleFactor` is unset
  because Playwright rejects it alongside a null viewport.
- `video` is pinned to 1300 × 762 to match the page area. If a Chrome update changes
  the toolbar height, adjust the size.

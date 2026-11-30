# Playwright tests

End-to-end tests for the Drupal LMS demo kit. First time? See [SETUP.md](SETUP.md).

Tests live in `tests/`. Settings live in `playwright.config.ts`.

## Running tests

There are two places to run tests. Both use the same test files.

| Where | Run from | Command |
|---|---|---|
| DDEV container | anywhere in the project | `ddev playwright test` |
| Mac host | `test/playwright` | `npx playwright test` |

> `npx playwright ...` commands must be run from `test/playwright`.
> If npx asks to install packages, you're in the wrong folder.

Common variations:

```bash
npx playwright test --ui                  # UI mode: run, step through, pick locators
npx playwright test -g "Molly"            # only tests whose name matches
npx playwright test --project=chromium    # one browser (chromium, firefox, webkit, chrome)
npx playwright test --headed              # show the browser window
npx playwright test --debug               # pause before the first step
```

## Viewing reports

```bash
npx playwright show-report            # Mac
ddev playwright show-report           # container; open https://drupal-lms-demo-kit.ddev.site:9324
```

## Testing a different site

Tests default to the local DDEV site. Override with `BASE_URL`, giving the root URL
only, with no path:

```bash
BASE_URL=https://pr123-abc.tugboatqa.com npx playwright test
```

The login test's credentials can be overridden the same way:

```bash
BASE_URL=https://staging.example.com TEST_USER=demo TEST_PASS=secret npx playwright test
```

Don't point tests that create or change content at a site whose data matters.

## Recording videos

Setting `VIDEO=1` turns on recording and slows each step down so it's watchable.
The Molly login test also holds on its final page for 3 seconds before closing.

```bash
VIDEO=1 npx playwright test -g "Molly" --project=chrome --headed
```

Adjust the pace with `SLOWMO`, in milliseconds per step (the default when recording is 1500):

```bash
VIDEO=1 SLOWMO=2500 npx playwright test -g "Molly" --project=chrome --headed
```

### Option 1: Playwright's built-in video (page content only)

Saved automatically to:

```
test-results/<test-name>-<browser>/video.webm
```

It's also embedded in the HTML report. `test-results` is wiped at the start of
every run, so copy out anything you want to keep. To convert to MP4:

```bash
brew install ffmpeg
ffmpeg -i video.webm video.mp4
```

The `chrome` project records at 1300 × 762, matching its window. Other projects use
Playwright's default viewport size.

### Option 2: Screen recording in real Chrome (shows the browser frame)

The `chrome` project always opens at the same position and size, so the recording
frame can be reused between takes.

1. Type the command in Terminal, but don't press Enter yet:
   `VIDEO=1 npx playwright test -g "Molly" --project=chrome --headed`
2. Press **Cmd+Shift+5**, choose **Record Selected Portion**, and position the frame
   over where Chrome opens. The frame is remembered between takes.
3. Click **Record**, switch to Terminal, and press Enter.
4. When Chrome closes, stop recording with the ■ button in the menu bar.
5. The `.mov` file saves to the Desktop by default (check Cmd+Shift+5 → **Options** → Save to).

To position the frame without recording, run with `--debug`. Chrome opens paused and stays open.

## Writing tests

```bash
npx playwright codegen https://drupal-lms-demo-kit.ddev.site   # record clicks as test code
```

In UI mode, use the target icon (◎) to hover over elements and copy their locators.
Prefer `getByRole` and `getByLabel` locators, which match what a user sees.

## Troubleshooting

- **`ERR_CERT_AUTHORITY_INVALID` or `SEC_ERROR_UNKNOWN_ISSUER`:** confirm
  `ignoreHTTPSErrors: true` is set in the top-level `use:` block of the config.
- **npx prompts to install `playwright`:** you're not in `test/playwright`.
- **The window closes too fast to see:** use `--debug`, or `VIDEO=1` for the slowed pace.

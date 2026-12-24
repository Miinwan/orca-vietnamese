---
name: run-orca-vietnamese
description: Build, run, check and test the Vietnamese language pack for Orca. Use when asked to rebuild locales/vi.json, run the pack's checks or tests, confirm a translation fix reaches the build, or try the pack in the Orca app.
---

A data-only plugin: the scripts in `tools/` build `locales/vi.json`, and the Orca app loads it.
Drive the build with `.claude/skills/run-orca-vietnamese/smoke.sh`, which works in a temporary copy
and leaves the checkout alone. Paths are relative to the repo root.

Needs Node.js 22 or newer and Python 3.11 or newer. There is nothing to install.

## Run (agent path)

```bash
.claude/skills/run-orca-vietnamese/smoke.sh
```

It prints the build's counts and four `ok` lines: the build reproduces the committed catalog, the
checks pass, an override reaches the catalog, and the plugin folder is complete.

After changing a translation, rebuild in place and check:

```bash
python3 tools/merge-drafts.py
node tools/build-pack.mjs
python3 tools/unify-terms.py && node tools/build-pack.mjs
node tools/check-pack.mjs
node tools/check-review.mjs
python3 tools/check-consistency.py
git diff --stat
```

`invalid` and `missing` in the build's output must be 0. A rejected string stays in English, and its
key is listed in `sources/missing-<version>.txt`.

## Test

```bash
node tools/test-build-pack.mjs
node tools/test-checks.mjs
```

## In the app

Orca is a desktop app and was not available where this skill was written, so loading the pack in it
is not covered. Follow the Install section of `README.md`. `tools/main-catalog-keys.mjs` also needs
an Orca install.

## Gotchas

- `tools/review/part-9-unified.json` loads after every other review file, so an `update-*.json` entry
  for one of its keys has no effect. Put the fix in `tools/overrides.json`.
- `tools/build-pack.mjs` names the English catalog, and the other scripts read the name from there.

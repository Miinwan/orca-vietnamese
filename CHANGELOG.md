# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.10.1] - 2026-12-30

### Changed

- A host (a computer that runs Orca, SSH or WSL) is now "máy" everywhere, and "máy chủ" is kept for servers. 295 strings changed.

### Fixed

- Reread the last 349 strings from the first machine draft that nobody had checked closely, and rewrote 235 of them that were wrong, unclear or stiff.

## [1.10.0] - 2026-12-30

### Added

- Translations for 1,466 strings that Orca 1.4.327 added, including the unified sidebar and threads, the start page, moving projects between Windows and WSL hosts, simulator tools, portable settings, Mistral Vibe and Copilot accounts, and suggested prompts for more agents.

### Changed

- The pack now requires Orca 1.4.327 or newer.
- Protected keys follow the protected copy list of Orca 1.4.327.
- Translations of 93 strings whose English changed now follow the new text, such as "Split Pane Right".
- A terminal pane is called "khung" everywhere, and modifier clicks are written as "⌘-nhấp".
- Coverage is 25,977 of 30,244 strings, with 1,176 kept in English on purpose, 3,091 protected by Orca and none missing. That is 96% of everything a pack may translate.

### Fixed

- Corrected over 300 older strings. Names of agents, programming languages, keys, sounds and commands are no longer translated, and wrong meanings from the first machine draft are rewritten.
- `tools/check-review.mjs` reports text that is too long or holds control or bidi characters, which the build drops.
- `tools/unify-terms.py` keeps a name it restored to English when it runs again.
- Every check follows the English catalog named in `tools/build-pack.mjs`.

## [1.9.0] - 2026-12-20

### Added

- Translations for 921 strings that Orca 1.4.315 added or changed, including the App rail introduction, bot folders, plugin catalog highlights, settings page groups, native chat usage and uploads, Antigravity account verification, built-in skill and slash command descriptions, and cookie import warnings.

### Changed

- The pack now requires Orca 1.4.315 or newer.
- Protected keys follow the protected copy list and translatable plugin chrome of Orca 1.4.315.
- Familiar English terms stay in English across the whole pack: model, plugin, skill, subagent, credit, API key, dashboard, runtime, log, script, diff, cookie and the Prompt label, as do the names Muse and Cursor. This changes 705 strings.
- Coverage is 24,987 of 28,951 strings, with 1,056 kept in English on purpose, 2,908 protected by Orca and none missing. That is 96% of everything a pack may translate.
- Translations of 470 strings whose English Orca 1.4.315 shortened or reworded now follow the new text.

## [1.8.0] - 2026-12-16

### Added

- Translations for 2,650 strings, nearly all added or changed in Orca 1.4.311, including native chat, project settings, Lark, Discord, Telegram and iMessage Bots, browser import, multi-repository source control, the account directory and moving WSL hosts.

### Changed

- The pack now requires Orca 1.4.311 or newer.
- Protected keys follow the protected copy list and translatable plugin chrome of Orca 1.4.311.
- Coverage is 24,717 of 28,568 strings, with 988 kept in English on purpose, 2,863 protected by Orca and none missing. Orca now measures coverage over everything a pack may translate, which is 96% covered.
- `tools/main-catalog-keys.mjs` reads the English catalog from `out/main/chunks/en-*.json`, where Orca 1.4.311 ships it, and still reads the older layouts.

### Fixed

- Clearer wording for a Telegram polling conflict, retrying a diff, the workspace repository count and "Every 7 days" schedules.

## [1.7.0] - 2026-12-06

### Added

- Translations for 1,830 strings that Orca 1.4.291 added or changed, across the main process catalog, Bots, native chat, workspace cleanup, the resource manager, WSL hosts, settings and the status bar.

### Changed

- The pack now requires Orca 1.4.291 or newer.
- Protected keys follow the protected copy list of Orca 1.4.291.
- Coverage is 22,730 of 26,135 strings, with 931 kept in English on purpose, 2,474 protected by Orca and none missing. The main process catalog is 98% covered, and 96% of everything a pack may translate.
- `tools/main-catalog-keys.mjs` reads the main process catalog from `app.asar`, where Orca 1.4.291 bundles it.

### Fixed

- DeepSeek Harness is shown by its product name instead of a literal translation.

## [1.6.1] - 2026-11-24

### Added

- Translations for the rest of the strings added in Orca 1.4.272, including Bot settings, items and paired servers, the worker dock, native chat questions and queued messages, Antigravity sign-in choices, the app rail, memory and disk notices, release channels and chat deletion.

### Changed

- Translations for the 130 strings whose English changed in Orca 1.4.272. Interrupted chats that resume after a restart are now called agents.
- Coverage is 21,615 of 24,700 strings, with 903 kept in English on purpose, 2,182 protected by Orca and none missing.

### Fixed

- Clearer wording in several Bot templates and messages: leaked secrets, alerts that fire, the sign-in address to paste, and the Replies setting of a group.

## [1.6.0] - 2026-11-24

### Added

- Translations for the strings Orca 1.4.272 shows from its main process: the new Bot templates, their skills and schedules, Bot failure and tool sign-in messages, group attachments, Bot notices, app connector lines and chat deletion.
- `check-pack.mjs` reports coverage the way Orca counts it, for the main process catalog and the full catalog, and fails when the main process catalog is under the 80% Orca needs to offer the pack. `tools/main-catalog-keys.mjs` reads that catalog from an Orca install.

### Changed

- The pack now requires Orca 1.4.272 or newer.
- Protected keys follow the protected copy list of Orca 1.4.272.
- Coverage is 21,013 of 24,700 strings, with 884 kept in English on purpose, 2,182 protected by Orca and 621 not translated yet. The main process catalog is 98% covered.

### Fixed

- Tiếng Việt showed as unavailable in Orca 1.4.272, because the pack covered only 53% of the main process catalog.

### Removed

- Translations for the 113 strings Orca 1.4.272 no longer uses.

## [1.5.1] - 2026-11-21

### Changed

- The manifest uses format 2 and no longer sets a publisher, so Orca takes it from the GitHub owner and the pack can be listed in the Orca community catalog.

## [1.5.0] - 2026-11-21

### Added

- Translations for the strings added or changed in Orca 1.4.266, including Bots (setup, who can ask, webhooks, connectors, import and automations), native chat, Workspace Cleanup, voice cleanup, uninstall, Antigravity accounts, agent CLI updates and the new sidebar items.

### Changed

- The pack now requires Orca 1.4.266 or newer.
- Protected keys follow the protected copy list of Orca 1.4.266, which adds the bot access prompts.
- Coverage is 20,744 of 23,650 strings, with 870 kept in English on purpose, 2,036 protected by Orca and none missing.

### Removed

- Translations for the 423 strings Orca 1.4.266 no longer uses.

## [1.4.0] - 2026-11-11

### Added

- Translations for the strings added or changed in Orca 1.4.256, including voice dictation, saved passwords, Git Graph, Chat UI onboarding and branch switching.
- Checks for the string rules of Orca 1.4.256: no control or bidirectional characters, no added line breaks, and at most 4 times the English length (at least 64 characters).

### Changed

- The pack now requires Orca 1.4.256 or newer.
- Protected keys follow the protected copy list of Orca 1.4.256, which also covers destructive confirmations and native message boxes.
- Coverage is 17,443 of 19,624 strings, with 792 kept in English on purpose, 1,389 protected by Orca and none missing.
- Shortcut placeholders such as `{terminal.splitRight}` are checked like other placeholders.

### Fixed

- The feature wall animations broke because their CSS was translated. That CSS now stays in English.

### Removed

- Translations for the 708 strings Orca 1.4.256 no longer uses.

## [1.3.0] - 2026-11-02

### Added

- Translations for the strings added or changed in Orca 1.4.245.
- A `displayName` of `Tiếng Việt`, so the Language list shows the name in Vietnamese.

### Changed

- The pack now requires Orca 1.4.245 or newer.
- Coverage is 17,030 of 18,316 strings, with 761 kept in English on purpose, 525 protected by Orca and none missing.
- Kept English terms are capitalized at the start of a sentence.

### Fixed

- The pack did not appear in the Language list because it covered less than the 80% of the main catalog that Orca requires.

## [1.1.0] - 2026-10-20

### Added

- First release of the language pack, built against Orca 1.4.230.

[Unreleased]: https://github.com/Miinwan/orca-vietnamese/compare/v1.10.1...HEAD
[1.10.1]: https://github.com/Miinwan/orca-vietnamese/compare/v1.10.0...v1.10.1
[1.10.0]: https://github.com/Miinwan/orca-vietnamese/compare/v1.9.0...v1.10.0
[1.9.0]: https://github.com/Miinwan/orca-vietnamese/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/Miinwan/orca-vietnamese/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/Miinwan/orca-vietnamese/compare/v1.6.1...v1.7.0
[1.6.1]: https://github.com/Miinwan/orca-vietnamese/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/Miinwan/orca-vietnamese/compare/v1.5.1...v1.6.0
[1.5.1]: https://github.com/Miinwan/orca-vietnamese/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/Miinwan/orca-vietnamese/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/Miinwan/orca-vietnamese/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/Miinwan/orca-vietnamese/releases/tag/v1.3.0

---
phase: 01-vault-foundation-and-conventions
plan: 05
subsystem: lint
tags: [lint, frontmatter, hooks, posttooluse, tdd]
requires: [01-02, 01-03]
provides:
  - scripts/lib/frontmatter.mjs (EXCLUDED_BASENAMES, splitFrontmatter, inScope, checkFilename, lintNote)
  - scripts/lint-frontmatter.mjs (exec-form PostToolUse hook, --mode write|read, always exit 0)
  - .claude/settings.json PostToolUse hooks for Write|Edit|MultiEdit (write) and Read (read)
affects: [01-06, 01-07, phase-02+ writing workflows]
tech-stack:
  added: []
  patterns: [pure lint library + thin hook entry, findings phrased as facts, hook reads file from disk not tool_input, tmpdir project for hook integration tests]
key-files:
  created:
    - scripts/lib/frontmatter.mjs
    - scripts/lint-frontmatter.mjs
    - scripts/test/frontmatter.test.mjs
    - scripts/test/hook.test.mjs
  modified:
    - .claude/settings.json
decisions:
  - The lint skips value-kind checks for type/status/schema_version when steps 9-11 already reported them, so each problem is reported once
  - Empty frontmatter (`---\n---`) is reported as "frontmatter is empty" instead of "not a key/value mapping"
  - Malformed hook stdin is reported as "Frontmatter lint could not run" (exit 0), same as any other thrown error
metrics:
  duration: 9min
  completed: 2026-12-11
---

# Phase 1 Plan 05: Frontmatter Lint Hook Summary

A pure frontmatter lint library and a thin exec-form PostToolUse hook. The lint covers fences, BOM and CRLF, YAML errors, key style, universal and type-specific required keys, unknown keys, value kinds, enums and formats, unquoted wikilinks, the `t_sort` and `story_sort` formulas, Templater syntax, empty bodies and filenames. The hook is wired for `Write|Edit|MultiEdit` (write mode) and `Read` (read mode). It reports findings as `additionalContext`, never blocks a write, and always exits 0.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 (RED) | Failing lint and hook tests | 951afec | scripts/test/frontmatter.test.mjs, scripts/test/hook.test.mjs |
| 1 (GREEN) | Lint library and hook entry | 2e7615f | scripts/lib/frontmatter.mjs, scripts/lint-frontmatter.mjs |
| 2 | Wire PostToolUse hooks | 507042d | .claude/settings.json |

## Verification

- `node --test "scripts/test/*.test.mjs"`: 81 pass, 0 fail (this includes Plan 02's schema tests).
- `node scripts/check-foundation.mjs --only hooks,style`: 9 passed, 0 failed.
- The settings node check exits 0: outputStyle is still `Dev Editor` and there are 2 PostToolUse entries.
- Smoke test: running the real hook in read mode on `_studio/schemas/character.md` prints nothing. It was tried with both forward-slash and backslash Windows paths.
- Every `pfs-example` block in `_studio/schemas/` lints clean, and so does every schema doc's own frontmatter. The schemas and the linter agree, and no schema doc needed editing.
- `process.exit(2)` appears 0 times in the hook. There are no `.md` fixtures under `scripts/`.

## Deviations from Plan

- **[Rule 2] Extra test coverage:** these tests were not in the plan's list: unclosed fence, non-mapping frontmatter, BOM, t_day out of range, story_sort mismatch, unknown type, schema_version mismatch, empty required key, a registered field on the wrong type, missing file, malformed stdin, and the schema docs' own frontmatter.
- The hook sets `process.exitCode = 0` and does not call `process.exit(0)`, so stdout always flushes before exit. The behavior is the same: it always exits 0.
- The obsidian group of check-foundation was not run. Plan 06 owns `.obsidian/` and runs in parallel.

## Known Stubs

None.

## Self-Check: PASSED

- All 5 files exist. Commits 951afec, 2e7615f and 507042d are present in `git log`.

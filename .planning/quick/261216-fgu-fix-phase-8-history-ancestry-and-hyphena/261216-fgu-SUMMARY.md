---
phase: quick-261216-fgu
plan: 01
subsystem: integrity-tooling
tags: [validate, git-history, harness-purity]
requires: []
provides:
  - "Ancestry-based handling of series removal in snapshot immutability"
  - "Hyphen-safe harness purity regexes"
key-files:
  modified:
    - scripts/lib/validate.mjs
    - scripts/test/validate.test.mjs
decisions:
  - "A series removal counts only on the current branch's first-parent line; it ignores that commit and its ancestors for the slug"
requirements-completed: [TLS-01]
completed: 2026-12-16
---

# Quick Task 261216-fgu: Phase 8 history ancestry and hyphenated purity hits Summary

Merging a side branch that emptied a series folder no longer drops the current branch's snapshot history, and text such as `time-series/decay/` is no longer reported as HARNESS_PURITY.

## Commits

| Task | Commit | Message |
|------|--------|---------|
| 1 (test) | ff83504 | add failing tests for side-branch series removal |
| 1 (fix) | 473b67c | ignore only ancestors of a series removal commit |
| 2 (test) | 530e3d9 | add failing test for hyphenated series text |
| 2 (fix) | 9cdbaa9 | stop purity matching series after a hyphen |

## Test-first results

- `ignores a folder emptied only on a merged side branch`: failed before the fix (no findings), passes after.
- `keeps history when a merged side branch removed the series but the merge kept it`: failed before the fix (no findings), passes after.
- `does not match "series" after a hyphen`: failed before the fix (three hits), passes after.
- `still flags nested and linked series paths`: a guard test, not expected to fail before the change.
- No existing test was edited.

## Verification

- `npm test`: 617 passed, 0 failed.
- `npm run check`: 265 passed, 0 failed.
- `node scripts/validate.mjs`: `OK 0 findings, 0 warnings`.

## Deviations from Plan

None in behavior. The second new test asserts that the merge throws (`assert.throws`) where the plan said to catch it, so a merge that stopped conflicting would be noticed.

## Known Stubs

None.

## Self-Check: PASSED

Both modified files exist and commits ff83504, 473b67c, 530e3d9 and 9cdbaa9 are in `git log`.

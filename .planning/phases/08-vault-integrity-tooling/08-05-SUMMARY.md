---
phase: 08-vault-integrity-tooling
plan: 05
subsystem: testing
tags: [node, git, validation, immutability, purity]

requires:
  - phase: 08-vault-integrity-tooling
    provides: validate library, CLI and lifecycle tests (08-01 to 08-04)
provides:
  - "History-aware snapshot immutability: committed renames and deletions are flagged"
  - "Harness purity flags decision-note links and series/<slug> without a slash for real series"
  - "Recorded accepted limits"
affects: [phase 08 re-verification]

tech-stack:
  added: []
  patterns:
    - "Write-once check compares distinct committed blob versions, not commit counts"

key-files:
  created: []
  modified:
    - scripts/lib/validate.mjs
    - scripts/test/validate.test.mjs
    - .planning/phases/08-vault-integrity-tooling/08-VALIDATION.md

key-decisions:
  - "08-05: a snapshot restored at its old path with identical content clears an immutability finding; edit-then-revert stays flagged"
  - "08-05: bare series slugs in prose are not flagged (orchestrator default, not yet approved by the author)"

requirements-completed: [TLS-01]

duration: 3min
completed: 2026-12-16
---

# Phase 8 Plan 5: Gap Closure for Immutability and Harness Purity Summary

**The validator now reports committed renames and deletions of baseline and actual snapshots from git history, and flags real series named by decision-note link or by `series/<slug>` without a trailing slash.**

## Performance

- **Duration:** about 3 min
- **Started:** 2026-12-16T17:57:27Z
- **Completed:** 2026-12-16
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- `seriesHistory` reads blob versions and deletions from `git log --raw`, and ignores the history of a series that was removed.
- Deleting and restoring `STATE.md` does not unlock existing snapshots.
- Both gaps in 08-VERIFICATION.md have tests that now report findings; the bare-slug form stays unflagged by design.

## Task Commits

1. **Task 1: Flag committed deletions and renames** - `c3473c2` (test), `b3d80b0` (fix)
2. **Task 2: Widen harness purity and record the limit** - `28fb109` (test), `4833268` (fix)

## Verification

`npm test && npm run check && node scripts/sync-types.mjs --check && node scripts/validate.mjs` exited 0:

- `npm test`: 613 pass, 0 fail
- `npm run check`: 265 passed, 0 failed
- `sync-types.mjs --check`: types.json in sync
- `validate.mjs`: OK 0 findings, 0 warnings

## Decisions Made

Followed the plan as specified.

## Deviations from Plan

None - plan executed exactly as written.

## Accepted limits

- Purity does not flag a bare series slug in prose. Default chosen by the orchestrator during gap planning to avoid false positives (ROADMAP criterion 4); the author may override. Not yet approved by the author.
- Immutability treats a series as removed only when a commit that deletes files leaves nothing under its folder, and then ignores its history up to that commit. Deleting STATE.md alone does not reset anything.
- A series folder rename, and whole-series removal followed by recreation, are not checked for edits.
- A change made only inside a merge commit's conflict resolution is not seen in history.
- Renaming a character folder or snapshot file is reported; restoring the file at its old path with identical content clears it.

## Issues Encountered

None.

## Known Stubs

None.

## Next Phase Readiness

Ready for Phase 8 re-verification. The verification report's warnings (`(none ...)` parentheticals in the snapshot diff, wikilinks inside comments) were out of scope and are unchanged.

---
*Phase: 08-vault-integrity-tooling*
*Completed: 2026-12-16*

## Self-Check: PASSED

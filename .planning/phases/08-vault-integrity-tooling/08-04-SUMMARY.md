---
phase: 08-vault-integrity-tooling
plan: 04
subsystem: testing
tags: [node, integration-test, validation, snapshot-diff]

requires:
  - phase: 08-vault-integrity-tooling
    provides: validate and snapshot-diff libraries and CLIs (08-01 to 08-03)
provides:
  - "Full-lifecycle sample series (Phases 2-7 note types) with a validation and snapshot diff test"
  - "Snapshot diff treats placeholder-only sections as empty"
  - "Signed-off 08-VALIDATION.md"
affects: [phase 08 verification]

tech-stack:
  added: []
  patterns:
    - "A section holding only placeholder text is compared as an empty section"

key-files:
  created:
    - scripts/test/lifecycle-series.mjs
  modified:
    - scripts/test/validate.test.mjs
    - scripts/lib/snapshot-diff.mjs
    - scripts/test/snapshot-diff.test.mjs
    - .planning/phases/08-vault-integrity-tooling/08-VALIDATION.md

key-decisions:
  - "08-04: the validator keeps reporting unresolved links in decision notes (author decision)"
  - "08-04: only a whole-section placeholder (None recorded., None yet., None., (none ...)) counts as empty; prose starting with None is content"

requirements-completed: [TLS-01, TLS-02]

duration: 12min
completed: 2026-12-16
---

# Phase 8 Plan 4: Full-lifecycle Validation and Sign-off Summary

**The validator passes a committed Phases 2-7 sample series with no findings, the snapshot diff now compares placeholder sections against tables row by row, and the author approved Phase 8 before that last fix.**

## Author Review

The author answered the Task 2 checkpoint with "Approved, fix 1, keep 2".

- **Approval timing:** the approval came before fix 1. The author has **not** re-reviewed the fixed diff output.
- **Fix 1:** placeholder text now counts as an empty section (done, see Deviations).
- **Keep 2:** the validator keeps reporting unresolved links in decision notes. Nothing was changed. The live vault currently has 0 findings.

## Performance

- **Duration:** about 12 min from the Task 1 commit to sign-off, including the checkpoint wait
- **Completed:** 2026-12-16
- **Tasks:** 3 of 3

## Task Commits

1. **Task 1: full-lifecycle sample series and diff test** - `aefcc0f` (test)
2. **Task 2: author review, fix 1** - `fd8277b` (failing test), `4c4769e` (fix)
3. **Task 3: validation sign-off** - `27b02a7` (docs)

## Verification

- `npm test`: 599 passed, 0 failed
- `npm run check`: 265 passed, 0 failed
- `node scripts/sync-types.mjs --check`: types.json in sync
- `node scripts/validate.mjs`: 0 findings, 0 warnings
- On the sample series, baseline to `_r2` (`None recorded.` to a table) prints `EQUIPMENT + Porter frame: Grade=Common`.

## Deviations from Plan

**1. [Author-requested] Placeholder sections in the snapshot diff**

- **Found during:** Task 2 review
- **Issue:** a change from `None recorded.` to a table was diffed as raw table lines.
- **Fix:** `scripts/lib/snapshot-diff.mjs` treats a placeholder-only section as empty, in every compared section. Wordings come from the templates (`(none ...)`), past snapshots (`None recorded.`) and the sample series (`None yet.`).
- **Limit:** a placeholder under a `###` subheading, or beside other text, is still compared as text.
- **Commits:** `fd8277b`, `4c4769e`

## Issues Encountered

- `TLS-01` and `TLS-02` were already marked Complete in REQUIREMENTS.md before this plan's sign-off, so Task 3 had nothing to change there.
- The ROADMAP.md progress table has stale rows for Phases 4-6. This is outside this plan and was left alone.

## Known Stubs

None.

## Next Phase Readiness

All four Phase 8 plans are done. Phase-level verification has not been run here.

## Self-Check: PASSED

`scripts/test/lifecycle-series.mjs` exists, and commits `aefcc0f`, `fd8277b`, `4c4769e` and `27b02a7` are in the log.

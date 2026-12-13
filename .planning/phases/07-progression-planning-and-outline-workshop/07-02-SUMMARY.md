---
phase: 07-progression-planning-and-outline-workshop
plan: 02
subsystem: scripts
tags: [pacing, outline, snapshot, cli, permissions]

requires:
  - phase: 07-progression-planning-and-outline-workshop
    provides: pfs-power-curve, pfs-conflicts and pfs-milestones block shapes (07-01)
  - phase: 05-characters-snapshot-archive-and-interviews
    provides: loadCast, resolveAsOf, snapshot tracks and revision chains
provides:
  - "scripts/pacing.mjs: read-only pacing report with --series, --book, --draft and --json"
  - "scripts/lib/pacing.mjs: RESOLVERS, parseBlock, loadPlans, applyDraftMilestones, pacingReport, formatPacing"
  - "activeSnapshots in cast.mjs as the one liveness rule, and extractBlocks in schemas.mjs"
  - "Allow entry for node scripts/pacing.mjs (D-17)"
affects: [outline skill, promote outline writer, continuity auditor, G6 checklist]

tech-stack:
  added: []
  patterns: [draft overlay of virtual planned snapshots so checks run before any canon write]

key-files:
  created:
    - scripts/pacing.mjs
    - scripts/lib/pacing.mjs
    - scripts/test/pacing.test.mjs
  modified:
    - scripts/lib/cast.mjs
    - scripts/lib/schemas.mjs
    - scripts/test/cast.test.mjs
    - .claude/settings.json
    - scripts/check-foundation.mjs

key-decisions:
  - "ABOVE prints one line per character, book and limit, naming the highest snapshot, so later snapshots do not repeat the same break"
  - "PLN-01, PLN-03 and PLN-04 stay pending: later Phase 7 plans list them for the outline skill and promote steps; only TLS-03 is marked complete"

requirements-completed: [TLS-03]

duration: 4min
completed: 2026-12-13
---

# Phase 7 Plan 2: Pacing Report Summary

**`pacing.mjs` reports tiers per book, breakthrough gaps, conflict mix, grid and ceiling breaks and planned-snapshot integrity, for canon plans or for an unwritten draft, and writes nothing.**

## Performance

- **Duration:** about 4 min
- **Started:** 2026-12-13T21:30:57Z
- **Completed:** 2026-12-13T21:34:35Z
- **Tasks:** 3
- **Files modified:** 8

## Accomplishments

- As-of resolution and pacing now share `activeSnapshots`; as-of behaviour is unchanged.
- The report covers all twelve flag codes, all advisory and relative to the series' own grid, with no thresholds.
- `--draft` turns draft milestones into virtual planned snapshots, so ABOVE, SKIP, STALL and DUPLICATE show before any canon write.
- `.claude/settings.json` changed by exactly one allow entry, and the exact-match check in `check-foundation.mjs` follows it.

## Task Commits

1. **Task 1: Shared liveness rule and multi-block reader** - `d349777` (test), `15edb09` (feat)
2. **Task 2: Pacing library** - `b1d436b` (test), `c8bf253` (feat)
3. **Task 3: CLI and permission entry** - `4578076` (test), `c9b140e` (feat)

## Decisions Made

See key-decisions above.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing validation] Two extra draft-milestone warnings**
- **Found during:** Task 2
- **Issue:** A `moved` or `dropped` entry with no `replaces`, or a misspelled `mark`, would have been applied wrongly or ignored without notice.
- **Fix:** Such entries are skipped with `missing replaces` or `unknown mark "<value>"`.
- **Files modified:** scripts/lib/pacing.mjs
- **Commit:** `c8bf253`

One test fixture of mine was wrong on first run (it produced DROP where SKIP was intended) and was corrected before the Task 2 commits.

## Issues Encountered

None.

## Notes for Later Plans

- REVIVED follows the plan's rule literally, so it also fires when the author rejects a proposed revision and means the earlier snapshot to stay current. It is advisory; the outline and promote text should not treat it as an error.

## Verification

- `node --test scripts/test/pacing.test.mjs`: 39 passed.
- `node scripts/check-foundation.mjs --only canon,style,hooks`: 47 passed, 0 failed.
- `npm test`: 524 passed, 0 failed (baseline 481).
- `node scripts/check-foundation.mjs`: 234 passed, 0 failed.
- `node scripts/pacing.mjs --bogus` exits 2; with no active series it prints `No active series.` and exits 0.

## Known Stubs

None.

## Next Phase Readiness

The outline skill, promote writer and auditor can call `node scripts/pacing.mjs --series <slug> [--draft <session note>]`.

## Self-Check: PASSED

Created files exist and commits d349777, 15edb09, b1d436b, c8bf253, 4578076 and c9b140e are in the log.

---
phase: 07-progression-planning-and-outline-workshop
plan: 04
subsystem: promote
tags: [outline, continuity-audit, subagent, planned-snapshots, promote]

requires:
  - phase: 07-progression-planning-and-outline-workshop
    provides: outline schema blocks and planned-snapshot conventions (07-01), pacing.mjs with --draft (07-02)
provides:
  - "Read-only subagent pfs-continuity-auditor with a fixed report contract"
  - "promote/outline.md: audit, one confirmation, write order and re-outline rules for outlines and planned snapshots"
affects: [07-05, 07-06, 07-07]

tech-stack:
  added: []
  patterns: ["The audit runs before any decision is written, because decision bodies are never edited"]

key-files:
  created:
    - .claude/agents/pfs-continuity-auditor.md
    - .claude/skills/pfs/skills/promote/outline.md
  modified:
    - .claude/skills/pfs/skills/promote/SKILL.md
    - .claude/skills/pfs/skills/snapshot/SKILL.md

key-decisions:
  - "An accepted outline is audited, confirmed once and written with its planned snapshots; dropping one snapshot line drops only that milestone"

requirements-completed: [PLN-05]

duration: 3min
completed: 2026-12-13
---

# Phase 07 Plan 04: Outline Promote Path and Continuity Auditor Summary

**Read-only continuity auditor subagent and the promote sub-procedure that audits an outline, confirms once, and writes it with `proposed` planned snapshots**

## Performance

- **Duration:** about 3 min
- **Started:** 2026-12-13T21:36:43Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments

- `pfs-continuity-auditor` (tools: Read, Grep, Glob) reports cited findings `C1..`, a NOT CHECKED list and a verdict line across ten checks.
- `promote/outline.md` covers the audit, one consolidated decision, OL coverage, planned-snapshot paths and order, the single confirmation, re-outlining and retirement.
- `promote/SKILL.md` dispatches `Outline:` proposals to it (108 lines); `snapshot/SKILL.md` records the book-exit and retirement conventions (84 lines).

## Task Commits

1. **Task 1: Continuity auditor subagent** - `1b08b92` (feat)
2. **Task 2: Promote sub-procedure for outlines** - `0121f69` (feat)

## Verification

- Both task verify commands exit 0.
- Full suite: 525/525 node tests, `check-foundation.mjs` 234/234.
- These are text checks. Neither the subagent nor the promote flow has been run live on a series.

## Decisions Made

- PLN-02 and PLN-03 stay pending, following the 07-01 and 07-02 convention: the author cannot use them until `/pfs:outline` is built in 07-05. PLN-05 is marked complete.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Carry-forward could start from a snapshot being moved**
- **Found during:** Task 2
- **Issue:** `as-of` still sees a planned snapshot that the same confirmation moves but has not yet superseded, so a milestone between the old and new point would inherit the moved change.
- **Fix:** `outline.md` says to carry from the snapshot before it.
- **Files modified:** .claude/skills/pfs/skills/promote/outline.md
- **Commit:** 0121f69

**2. [Rule 2 - Missing critical] REVIVED presented as advisory**
- **Found during:** Task 2
- **Issue:** The plan says to fix every REVIVED line, but the flag also fires when the author rejects a proposed revision so that the earlier snapshot stays current (noted in 07-02).
- **Fix:** `outline.md` says to leave the line in that case. The confirmation list also names every chain being retired.
- **Files modified:** .claude/skills/pfs/skills/promote/outline.md
- **Commit:** 0121f69

## Known Stubs

None in the files this plan touched. `/pfs:outline` itself is still a stub until 07-05, so nothing produces an `Outline:` proposal yet.

## Issues Encountered

- `outline.md` follows the plan in stopping on `REVISION` above 1 for any milestone not marked `moved` at that point. This also stops a previously dropped point from being re-planned as `new` on the same date and chapter; the author would give it another date or chapter. Worth checking in the 07-07 UAT.

## Next Phase Readiness

- 07-05 can point `book.md` and `check` mode at `../promote/outline.md` (sections `## Audit` and `## Re-outlining`).

## Self-Check: PASSED

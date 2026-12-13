---
phase: 06-protagonist-derivation-and-heroine-workflow
plan: 07
subsystem: harness
tags: [skills, heroine, audition, interview, promote, roster]

requires:
  - phase: 06-protagonist-derivation-and-heroine-workflow
    provides: "heroine schema and pacing presets (06-01), roster check and waivedPairs (06-04), heat and pacing settings and the heroine.md dispatch line (06-05)"
provides:
  - "Heroine audition path in /pfs:interview for a parked concept with no sheet"
  - "promote/heroine.md: one confirmation writes the heroine note, head sheet and baseline, plans bond stages and runs the roster check"
  - "Roster overlap waiver through /pfs:promote --direct allow overlap"
affects: [06-08, 06-09, interview, promote]

tech-stack:
  added: []
  patterns: ["A promote procedure file extends cast.md instead of repeating the sheet and baseline rules"]

key-files:
  created:
    - .claude/skills/pfs/skills/interview/audition.md
    - .claude/skills/pfs/skills/promote/heroine.md
  modified:
    - .claude/skills/pfs/skills/interview/SKILL.md
    - .claude/skills/pfs/skills/interview/grounding.md
    - _studio/schemas/session.md
    - .claude/skills/pfs/skills/promote/cast.md
    - .claude/skills/pfs/skills/promote/direct.md
    - scripts/check-foundation.mjs

key-decisions:
  - "The decision that removes a roster waiver uses area cast, never roster-waiver, so it is not read as a new waiver"
  - "A replacement baseline sets supersedes by hand when a new book or chapter gives it a new filename"

requirements-completed: []  # HER-02..07: 06-08 (router, status) and 06-09 (live UAT) still follow

duration: 2 min
completed: 2026-12-13
---

# Phase 6 Plan 07: Heroine Lifecycle Summary

**A parked heroine concept can now be auditioned through `/pfs:interview`, and one `/pfs:promote` writes her note, head sheet and baseline, plans her bond stages and reports the roster without blocking.**

## Performance

- **Duration:** about 2 min
- **Started:** 2026-12-13T17:44:09Z
- **Completed:** 2026-12-13T17:45:34Z
- **Tasks:** 3
- **Files modified:** 8

## Accomplishments

- `interview/audition.md` covers concept lookup, forms, grounding, per-fact proposals, the love-interest advisory and the adults-only rule.
- `promote/heroine.md` covers the completeness check, placement by pacing and heat, the single confirmation, harem coverage, the roster check and later placement changes.
- `cast.md` and `direct.md` route heroines to it, and `direct.md` documents overlap waivers.

## Task Commits

1. **Task 1: Audition path in /pfs:interview** - `5cd82c1` (feat)
2. **Task 2: Heroine promote and placement procedure** - `68530a8` (feat)
3. **Task 3: Cast, direct-change and waiver wiring** - `9f53a26` (feat)

## Decisions Made

None beyond the plan, apart from the two clarifications recorded above.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Waiver removal could have re-created the waiver**
- **Found during:** Task 3
- **Issue:** The plan said to remove a waiver with a new superseding decision but did not give its area. `waivedPairs` counts any canon `roster-waiver` decision naming two sheets, so a removal written with that area would keep the pair waived.
- **Fix:** `direct.md` requires `area: cast` on the removal decision.
- **Files modified:** `.claude/skills/pfs/skills/promote/direct.md`
- **Commit:** `9f53a26`

---

**Total deviations:** 1 auto-fixed (1 bug).
**Impact on plan:** None on scope.

## Verification

- Task verify commands exit 0.
- `node --test "scripts/test/*.test.mjs"`: 480 passed, 0 failed.
- `node scripts/check-foundation.mjs`: 210 passed, 0 failed.
- The procedures have not been run in a live series; that is 06-09.

## Known Stubs

None.

## Next Phase Readiness

- The router in `.claude/rules/pfs-core.md` still marks the audition route as Phase 6; 06-08 updates it.
- Plan 06-01 still waits on syncing `.obsidian/types.json` with Obsidian closed.

## Self-Check: PASSED

Both created files exist and commits `5cd82c1`, `68530a8` and `9f53a26` are in the log.

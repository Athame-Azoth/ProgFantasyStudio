---
phase: 06-protagonist-derivation-and-heroine-workflow
plan: 03
subsystem: readiness-gates
tags: [readiness, gate-checklist, facets, harem, protagonist]

requires:
  - phase: 04-world-and-system-workflows-with-readiness-gates
    provides: readiness.mjs rollup and checklist line format
  - phase: 05-characters-snapshot-archive-and-interviews
    provides: core cast checklist and the G4 gate
provides:
  - "_studio/checklists/core-protagonist.md with PC-01..PC-07 [G5]"
  - "Harem heroine items HM-01..06, 08, 09 retagged to G5, plus HM-10 (anchor heroine)"
  - "G5 in both readiness gate defaults, so PC IDs are known to promote ID validation"
affects: [06-06, 06-08, 06-09, outline]

tech-stack:
  added: []
  patterns:
    - "A new gate needs a studio checklist, [Gn] facet tags, and both gate defaults (lib and CLI)"

key-files:
  created:
    - _studio/checklists/core-protagonist.md
  modified:
    - _studio/facets/relationship.harem/checklist.md
    - _studio/facets/relationship.harem/MODULE.md
    - scripts/lib/readiness.mjs
    - scripts/readiness.mjs
    - _studio/STUDIO.md
    - _studio/schemas/facet.md
    - scripts/test/readiness.test.mjs

key-decisions:
  - "Core protagonist checklist uses prefix PC"
  - "Gacha-roster items GR-05 and GR-07..09 and the relationship.none items stay at G4; only harem heroine items move to G5"

requirements-completed: []  # HER-08 is listed by this plan but also needs the warn options from 06-08

duration: 2min
completed: 2026-12-13
---

# Phase 6 Plan 03: G5 Protagonist/Conflict Gate Summary

**Gate G5 now exists and is reported by default: a seven-item core protagonist checklist, plus the harem heroine items moved out of the G4 Cast gate and a new anchor-heroine item.**

## Performance

- **Duration:** about 2 min
- **Started:** 2026-12-13T17:34:11Z
- **Completed:** 2026-12-13T17:35:24Z (tasks)
- **Tasks:** 2
- **Files modified:** 8

## Accomplishments

- `core-protagonist.md` defines PC-01..PC-07, all G5.
- In a harem series G5 adds HM-01..06, 08, 09 and HM-10. HM-07 stays at G2 and G4 holds no harem items.
- `readiness.mjs` and `lib/readiness.mjs` both default to G1-G5.

## Task Commits

1. **Task 1: G5 checklists and harem retag** - `93d6691` (test), `fc1f994` (feat)
2. **Task 2: G5 in both gate defaults and STUDIO index** - `f263d91` (test), `2849fa3` (feat)

## Verification

- `node --test scripts/test/readiness.test.mjs scripts/test/facets.test.mjs`: 75 pass, 0 fail
- `node --test scripts/test/*.test.mjs`: 441 pass, 0 fail
- `node scripts/check-foundation.mjs --only world,cast`: 67 passed, 0 failed

## Deviations from Plan

None in the delivered files.

One acceptance criterion is inconsistent with the plan's own text: `grep -c "\[G5\]" _studio/checklists/core-protagonist.md` returns 8, not 7, because the intro sentence the plan dictates also contains `[G5]`. There are exactly 7 item lines, and a test asserts PC-01..PC-07.

## Issues Encountered

None.

## Known Stubs

None.

## Next Phase Readiness

- `.claude/rules/pfs-core.md` and the status skill still say "G1-G4". Plan 06-08 owns that wording and the matching `check-foundation.mjs` check.
- HER-08 stays pending until 06-08 adds the fill gap / continue as draft / record override options.

## Self-Check: PASSED

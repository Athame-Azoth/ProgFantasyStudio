---
phase: quick-261216-fu1
plan: 01
subsystem: harness
tags: [validator, promote, schemas, facets, permissions]
key-files:
  modified:
    - scripts/lib/validate.mjs
    - .claude/settings.json
    - scripts/check-foundation.mjs
    - .claude/skills/pfs/skills/promote/SKILL.md
    - _studio/schemas/state.md
    - scripts/test/facets.test.mjs
key-decisions:
  - "STATE phase is set forward-only by promote and stays informational; readiness gates control planning"
  - "affects never names a note that was not created"
completed: 2026-12-16
---

# Quick Task 261216-fu1: v1.0 audit warnings W1-W7 Summary

Fixed audit warnings W1-W7 and the negative-year item: query notes are no longer orphans, promote keeps `affects` resolvable and advances STATE `phase`, and facet sheet-fields match the field registry.

## Commits

| Task | Commit | Content |
|------|--------|---------|
| 1 | 317040b | W3 orphan exemption for `series/<slug>/queries/`; W5 allow entries for validate.mjs and snapshot-diff.mjs |
| 2 | 145a2d7 | W1, W2, W4, W6 text fixes; `--year=` / `--t-sort=` forms; three new foundation checks |
| 3 | 0300b3f | W7 sheet-field kinds and note-type prefix, with a test |

## Verification

- `npm test`: 620 pass, 0 fail
- `node scripts/check-foundation.mjs`: 268 pass, 0 fail
- `node scripts/validate.mjs`: 0 findings, 0 warnings
- `npm run test:hermes`: 12 pass
- The orphan test and the sheet-fields test were each seen to fail before the fix.

## Deviations from Plan

- The new sheet-fields test sits in the "facet and tone content" describe block, next to the existing sheet-fields test it was meant to sit beside (the plan named the "phase 3 completeness" block).
- Plan verify commands pointed at the main checkout; they were run in the worktree.

## Not verified

- W5: the two allow entries use the same ` *` form as the three existing ones. That the form also matches the no-argument call `node scripts/validate.mjs` rests on Claude Code's documented prefix-rule behavior; it was not exercised in a live permission prompt, so no extra entries were added.
- W1, W2 and W6 are instructions in skill text; no live promote run was done.

## Noted, out of scope

- Usage comments in `scripts/canon-query.mjs` still show `--year <Y>` (line 10 already documents `--year=-12` for negative years). The plan limited the change to `.claude` and `_studio`.

## Known Stubs

None.

## Self-Check: PASSED

Commits 317040b, 145a2d7 and 0300b3f are on the branch; nothing under `hermes/` or `series/` changed by these commits; STATE.md and ROADMAP.md untouched.

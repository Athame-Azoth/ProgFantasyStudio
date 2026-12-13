---
phase: 05-characters-snapshot-archive-and-interviews
plan: 08
subsystem: promote skill
tags: [promote, cast, snapshots, mirrors, open-questions]
requires: ["05-01", "05-03", "05-05", "05-07"]
provides:
  - "promote/cast.md: the D-01 cast promotion procedure"
  - "STATE open_questions bookkeeping in promote step 6"
affects:
  - ".claude/skills/pfs/skills/promote/SKILL.md"
  - ".claude/skills/pfs/skills/promote/direct.md"
  - ".claude/skills/pfs/skills/promote/impact.md"
tech-stack:
  added: []
  patterns: ["skill sub-file linked from SKILL.md to stay under the 150-line limit"]
key-files:
  created:
    - ".claude/skills/pfs/skills/promote/cast.md"
  modified:
    - ".claude/skills/pfs/skills/promote/SKILL.md"
    - ".claude/skills/pfs/skills/promote/direct.md"
    - ".claude/skills/pfs/skills/promote/impact.md"
decisions:
  - "A lint problem in a just-written baseline becomes an _r2 correction (snapshot-name --correction) on the author's yes, and the head sheet's as_of moves to it"
  - "An EXISTS/WRITE-ONCE answer from snapshot-name during cast promotion stops and tells the author"
metrics:
  duration: "~6 min"
  completed: 2026-12-12
---

# Phase 5 Plan 08: Promote cast procedure Summary

`/pfs:promote` now creates canon characters the D-01 way. `promote/cast.md` writes the head sheet and its baseline snapshot together, with both citing one decision. It offers relationship mirrors as separately declinable lines in the same confirmation (D-25), turns template drafts into canon through `--direct make <Name> canon`, records the no-calendar override, and sends power-field changes to `/pfs:snapshot`. Promote step 6 also keeps STATE `open_questions` equal to the number of open questions in the body.

## Tasks

| Task | Name | Commit | Files |
|---|---|---|---|
| 1 | Write promote/cast.md | ce9b7b4 | .claude/skills/pfs/skills/promote/cast.md |
| 2 | Wire cast.md into promote, direct, impact; open_questions | 363325c | promote/SKILL.md, direct.md, impact.md |

## Verification

- Task 1 grep needles (snapshot-name, cast, `mirror, can decline`, same confirmation, two decisions, `make <Name> canon`, no calendar yet, `story_sort: 1000`, `--correction`, `/pfs:snapshot`, `Override:`, D-25, D-07): all present. Only `series/<slug>` path forms. 49 lines.
- SKILL.md has 105 lines (< 150) and keeps every check-9 needle. direct.md no longer contains `make Elder Mo tier 5`.
- `node scripts/check-foundation.mjs --only canon,world`: exit 0 (77 passed, 1 failed; the one failure is the known `.claude/worktrees/` slug scan).
- `node scripts/check-foundation.mjs`: 183 passed, 1 failed (the same known worktree-only failure).
- `npm test`: 430 pass, 0 fail.

## Deviations from Plan

The carry-forward note about the write-once guard was already covered by the plan's step 7 ("Writes, in order"). Two small additions to that line:
- **[Rule 2] Correction details:** the command now spells out `--track baseline --correction`, and the head sheet's `as_of` and `## Snapshot history` point to the `_r2` correction afterward, so the head sheet never stays linked to the superseded baseline.
- **[Rule 2] EXISTS handling:** step 5 says that an `EXISTS` / `WRITE-ONCE` answer from `snapshot-name` stops the run and tells the author.

`series/apecore/STATE.md` was not touched, because the plan does not say to touch it. The new bookkeeping rule adds `open_questions` the next time promote runs.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: .claude/skills/pfs/skills/promote/cast.md
- FOUND: ce9b7b4, 363325c

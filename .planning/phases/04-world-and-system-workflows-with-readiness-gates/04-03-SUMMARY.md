---
phase: 04-world-and-system-workflows-with-readiness-gates
plan: 03
subsystem: canon-query helpers
tags: [calendar, naming, canon-query, banned-names, tdd]
requires: [scripts/lib/schemas.mjs extractBlock, scripts/lib/canon.mjs walkMarkdown/readNote]
provides:
  - "canon-query date (in-world date <-> t_year/t_day/t_sort/t_label)"
  - "canon-query check-names (studio + series banned lists + existing names)"
  - "_studio/naming/BANNED-NAMES.md seeded studio list"
affects: [worldbuild naming procedure, calendar world notes, impact pass]
tech-stack:
  added: []
  patterns: ["fenced ```yaml pfs-calendar block in the calendar world note", "untyped fixed BANNED-NAMES.md files with `- Name | seed|seen note` lines"]
key-files:
  created:
    - scripts/lib/calendar.mjs
    - scripts/lib/names.mjs
    - scripts/test/calendar.test.mjs
    - scripts/test/names.test.mjs
    - _studio/naming/BANNED-NAMES.md
  modified:
    - scripts/canon-query.mjs
    - scripts/lib/frontmatter.mjs
    - scripts/lib/canon.mjs
decisions:
  - "Calendar block keys: epoch_label, year_zero, day_unit, label_format, months[{name, days, kind}]; t_year is the year as written, year 0 rejected when year_zero: false"
  - "check-names prints the winning status's hits and appends lower-precedence hits as ` | also <status>: ...`"
  - "BANNED-NAMES.md added to canon.mjs FIXED_BASENAMES so the impact pass never flags it"
metrics:
  duration: 15min
  completed: 2026-12-12
  tasks: 2
  files: 8
---

# Phase 4 Plan 03: Calendar converter and multi-source name check Summary

Two read-only canon-query subcommands. `date` converts in-world dates to integer `t_year`/`t_day`/`t_sort` plus a `t_label` and back, reading a `pfs-calendar` block (WLD-03). `check-names` checks candidates against the studio and series banned lists and existing series names, using whole-token NFD matching and `near` substring warnings (WLD-09, D-19). Both sit on pure libraries with inline-fixture tests. The studio banned list ships with 12 entries tagged `seed` (D-16).

## Tasks

| Task | Name | Commits |
| ---- | ---- | ------- |
| 1 | Calendar library and `canon-query date` | 7aa1575 (test), aecc5e3 (feat) |
| 2 | Name-check library, `check-names`, seeded studio banned list | 40647d8 (test), a2b5857 (feat) |

## Verification

- `npm test`: 269 pass, 0 fail
- `node scripts/check-foundation.mjs`: exit 0 (including `--only canon`)
- `node scripts/canon-query.mjs check-names --series demo --names x` in the real vault: exit 2 (`series folder not found`)
- `canon-query.mjs` contains no `writeFileSync` or `fs.write`

## Deviations from Plan

**1. [Rule 2 - Missing critical] Banned lists skipped by the impact pass**
- **Found during:** Task 2
- **Issue:** Research Pattern 9 says `BANNED-NAMES.md` must also go into `FIXED_BASENAMES` in `lib/canon.mjs`. Without it, a series banned-list line that links a canon note could be flagged `needs_review` by `/pfs:promote`, which would add frontmatter to an untyped fixed file.
- **Fix:** Added `'banned-names.md'` to `FIXED_BASENAMES` (one line).
- **Files modified:** scripts/lib/canon.mjs
- **Commit:** a2b5857

**2. [Test fixture] Voss without a note in the CLI fixture**
- The plan's expected output `Voss (studio seed)` only matches if the fixture entry has no note. The fixture uses `- Voss | seed`, and a separate `Thorne | seed (surname)` entry covers the note label. The real studio list keeps `Voss | seed (surname)` as the plan specified.

## Notes for downstream plans

- `_studio/schemas/filenames.md` "Fixed per-series names" does not list `BANNED-NAMES.md` yet. That file belongs to the schema plans (04-01), so this plan did not edit it. Add it there.
- `grep -c "| seed"` on the studio list returns 13, because the intro bullet also contains the string. The parser counts 12 entries, all `seed`.

## Known Stubs

None.

## Self-Check: PASSED

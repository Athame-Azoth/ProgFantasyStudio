---
phase: 05-characters-snapshot-archive-and-interviews
plan: 06
subsystem: series-skeleton
tags: [bases, dataviewjs, dashboard, as-of, skeleton]
requires:
  - phase: 05-01
    provides: query schema, open_questions field
  - phase: 05-02
    provides: resolveAsOf, linkTarget, cutoffFor in scripts/lib/cast.mjs
provides:
  - per-series dashboard.base (cast by tier, latest snapshots, snapshot archive, relationships, gates and open questions)
  - per-series queries/as-of.md with a DataviewJS block proven equal to resolveAsOf
  - STATE skeleton starts with open_questions: 0
affects: [05-08 promote STATE bookkeeping, 05-11 UAT, new-series]
tech-stack:
  added: []
  patterns:
    - "Mock-dv equivalence test: the skeleton dataviewjs block runs via new Function('dv', src) against the same fixtures as the Node resolver"
key-files:
  created:
    - series/apecore/dashboard.base
    - series/apecore/queries/as-of.md
  modified:
    - _studio/skeleton/SKELETON.md
    - scripts/test/skeleton.test.mjs
    - scripts/check-foundation.mjs
    - .claude/skills/pfs/skills/new-series/SKILL.md
decisions:
  - "The dashboard.base block keeps the ````md series-file info string so the existing skeleton parser handles it; its body is raw Bases YAML"
  - "series/apecore/STATE.md left untouched (canon); open_questions gets added by promote bookkeeping in 05-08"
metrics:
  duration: ~15min
  completed: 2026-12-12
  tasks: 2
  files: 6
---

# Phase 5 Plan 06: Series dashboard and as-of query Summary

Every series now gets a 5-view Bases `dashboard.base` and a `queries/as-of.md` note. The note's DataviewJS block is checked against `resolveAsOf` on seven shared fixture cases using a mock `dv`, so the vault query and the chat answer cannot drift apart.

## Tasks

| Task | Name | Commit |
|------|------|--------|
| 1 | Dashboard and as-of skeleton blocks with equivalence tests | 0e52de9 |
| 2 | check-foundation, new-series list, apecore backfill | 6377330 |

## What was built

- `_studio/skeleton/SKELETON.md`: adds `open_questions: 0` to STATE, a note that `queries/` gets no `.gitkeep`, the `dashboard.base` block and the `queries/as-of.md` block (frontmatter inputs, How to use, the dataviewjs block, Without Dataview).
- `scripts/test/skeleton.test.mjs`: a five-targets test, a dashboard YAML/views/gates test and an out-of-lint-scope test. The as-of tests cover: lint clean, `type: query`, `query_track: canon`, plus seven mock-dv vs `resolveAsOf` cases (canon Y3, canon Y3 tier 3, planned Y3, superseded `_r2` baseline, head-sheet fallback at Y9, draft head sheet present in planned and absent in canon). An edge-rule coverage test checks that the fixtures really exercise those rules, and two tests confirm the block shows a prompt paragraph and no table when there is no `query_year` or no `dv.current()`.
- `scripts/check-foundation.mjs`: check 6 now expects 5 blocks. The new check 7b looks for the dashboard and as-of blocks, `dataviewjs` and `'type == "state"'`.
- new-series SKILL step 6 now lists both new files.
- `series/apecore/` got the backfill. I confirmed both files are byte-identical to the skeleton bodies after substituting `{{slug}}` -> `apecore`. `STATE.md` was not changed.

## Verification

- `npm test`: 387/387 pass
- `node scripts/check-foundation.mjs`: 184 passed, 0 failed
- `grep -c '^````md series-file '` = 5; the only placeholders are `{{date}}`, `{{logline}}`, `{{slug}}`, `{{title}}`

## Deviations from Plan

- I wrote the TDD RED and GREEN steps as one commit (tests and skeleton blocks together) rather than a separate failing-test commit, because the tests read the blocks they verify.
- While checking, I ran `node scripts/lint-frontmatter.mjs <file>` by hand. It waits on stdin (it runs as a hook), so I stopped it. The lint coverage comes from the `lintNote` assertions in the tests.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: series/apecore/dashboard.base, series/apecore/queries/as-of.md
- FOUND: commits 0e52de9, 6377330

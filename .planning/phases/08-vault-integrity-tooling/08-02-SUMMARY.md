---
phase: 08-vault-integrity-tooling
plan: 02
subsystem: testing
tags: [node, cli, snapshots, markdown-tables, diff]

requires:
  - phase: 05-characters-snapshot-archive-and-interviews
    provides: snapshot schema, snapshot naming, linkTarget
  - phase: 01-vault-foundation-and-conventions
    provides: readNote, walkMarkdown, readActive
provides:
  - "scripts/lib/snapshot-diff.mjs: snapshot parsing, diffing, formatting and snapshot resolution (read-only)"
  - "scripts/snapshot-diff.mjs: CLI with text and --json output"
  - "scripts/test/snapshot-diff.test.mjs: unit and CLI tests"
affects: [08-03, 08-04 live acceptance]

tech-stack:
  added: []
  patterns:
    - "Section diffs compare every table (grouped by first column) and line-diff the text around them"

key-files:
  created:
    - scripts/lib/snapshot-diff.mjs
    - scripts/snapshot-diff.mjs
    - scripts/test/snapshot-diff.test.mjs
  modified: []

key-decisions:
  - "Snapshot diff compares every table in a section and the text around them, so no change is silently dropped"
  - "species and role are compared as progression because facet sheet-fields list them"
  - "The DIFF count covers character changes only; axis metadata is listed but not counted"

patterns-established:
  - "Tables with the same first column in one section are compared as one, keyed by that column"

requirements-completed: [TLS-02]

duration: 2min
completed: 2026-12-16
---

# Phase 8 Plan 02: Snapshot Diff Summary

**Read-only `snapshot-diff.mjs` showing tier, stat, ability, equipment and relationship changes between two character snapshots, in text or JSON**

## Performance

- **Duration:** about 2 min in this run (the first test commit and draft library came from an earlier interrupted run)
- **Completed:** 2026-12-16
- **Tasks:** 2
- **Files:** 3

## Task Commits

1. **Task 1: snapshot diff library**
   - `8f01f56` (test, from the earlier run)
   - `b318767` (test, gaps found in review)
   - `8f1feeb` (feat)
2. **Task 2: CLI and CLI tests**
   - `de501f4` (test)
   - `ec602c4` (feat)

## Inherited draft

`scripts/lib/snapshot-diff.mjs` was found untracked. It passed the 14 committed tests, was reviewed against the plan and the snapshot schema, corrected (below), then committed. It already held `resolveSnapshot`, which belongs to Task 2: it was left out of the Task 1 commit and committed with the CLI, which gave the CLI tests a real failing state. `resolveSnapshot` is an export beyond the plan's list.

## Verification

- `node --test scripts/test/snapshot-diff.test.mjs`: 26 passed
- `node --test scripts/test/*.test.mjs`: 586 passed
- `node scripts/snapshot-diff.mjs` with no arguments: exit 2
- The CLI was exercised on temp-vault fixtures only, not on real series snapshots

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Only the first table of a section was compared**
- **Found during:** Task 1, draft review
- **Issue:** later tables and any text beside a table were ignored, so changes went unreported
- **Fix:** all tables are compared and the remaining text is line-diffed (`lines` on the section result)
- **Committed in:** `8f1feeb`

**2. [Rule 1 - Bug] A repeated `##` heading replaced the earlier one**
- **Found during:** Task 1, draft review
- **Fix:** the contents are joined
- **Committed in:** `8f1feeb`

**3. [Rule 2 - Missing Critical] `species` and `role` changes were not reported**
- **Found during:** Task 1, checking facet sheet-fields
- **Fix:** added to `PROGRESSION_KEYS`
- **Committed in:** `8f1feeb`

Empty table cells also now print as `(none)` in change lines.

**Total deviations:** 3 auto-fixed (2 bugs, 1 missing critical)

## Known limits

- A row moved between two tables that share a first column (for example from an Active to a Passive table) is not reported unless its cells also change.
- Renaming a table's first column reports its rows as removed and added.

## Known Stubs

None.

## Next Phase Readiness

The CLI is ready for 08-04 live acceptance.

## Self-Check: PASSED

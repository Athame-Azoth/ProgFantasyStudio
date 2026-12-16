---
phase: 08-vault-integrity-tooling
plan: 01
subsystem: testing
tags: [node, validation, git, wikilinks, templater]

requires:
  - phase: 05-characters-snapshot-archive-and-interviews
    provides: loadCast, headSync, snapshot naming and write-once tracks
  - phase: 01-vault-foundation-and-conventions
    provides: schema registry, lintNote, filename rules
provides:
  - "scripts/lib/validate.mjs: read-only library with seven integrity checks, validateVault and formatValidation"
  - "scripts/test/validate.test.mjs: temp-vault and real-git-repo tests"
affects: [08-03 validate CLI and wiring, 08-04 live acceptance]

tech-stack:
  added: []
  patterns:
    - "Snapshot history is read with one batched git log, without rename or copy following"
    - "Templates are checked by static rendering with sample values, then lintNote"

key-files:
  created:
    - scripts/lib/validate.mjs
    - scripts/test/validate.test.mjs
  modified: []

key-decisions:
  - "Immutability takes a snapshot's track from its filename, so editing frontmatter cannot unlock it"
  - "Immutability does not follow renames, so a new _rN file is never read as a second commit of the original"
  - "Harness purity skips .claude/settings.local.json as machine-local"

patterns-established:
  - "Finding shape { code, file, detail, severity }; warnings use code WARN and do not fail a report"

requirements-completed: []  # TLS-01 stays pending until the validate.mjs CLI ships (08-03)

duration: 3min
completed: 2026-12-16
---

# Phase 8 Plan 01: Vault Integrity Library Summary

**Read-only `validate.mjs` library covering schemas, duplicate names, links and orphans, `as_of` drift, git snapshot immutability, harness purity and template parity**

## Performance

- **Duration:** about 3 min in this run (the Task 1 test commit and draft library came from an earlier interrupted run)
- **Completed:** 2026-12-16
- **Tasks:** 2
- **Files:** 2

## Task Commits

1. **Task 1: schemas, duplicate basenames, links and orphans**
   - `7832fa1` (test, from the earlier run)
   - `fed1bd6` (feat)
2. **Task 2: as-of, immutability, purity, templates, aggregator**
   - `0a1e00d` (test)
   - `18e6619` (feat)

## Inherited draft

`scripts/lib/validate.mjs` was found untracked, left by an interrupted run. It held Task 1 only. Its committed tests passed, and it was reviewed against the plan, corrected (below), then committed. `scripts/lib/snapshot-diff.mjs` belongs to plan 08-02 and was left untouched and uncommitted.

## Verification

- `node --test scripts/test/validate.test.mjs`: 35 passed
- `node --test scripts/test/*.test.mjs`: 574 passed
- `node scripts/check-foundation.mjs`: exit 0
- All checks on the current vault: 0 findings, 0 warnings. It has no content series.
- All checks on a scratch clone at `f7233f5~1`, where `uat-outline` still existed: 1 finding, a real unresolved link (below)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Top-level series files reported as orphans**
- **Found during:** Task 1, running the draft on the real vault
- **Issue:** `series/ACTIVE.md` and `series/SERIES-INDEX.md` were flagged `ORPHAN`
- **Fix:** files directly under `series/` are exempt
- **Committed in:** `fed1bd6`

**2. [Rule 1 - Bug] Attachment embeds reported as broken**
- **Found during:** Task 1, draft review
- **Issue:** only `.md` files were indexed by name, so `![[map.png]]` could not resolve
- **Fix:** other files are indexed by full file name
- **Committed in:** `fed1bd6`

**3. [Rule 2 - Missing Critical] Local settings excluded from purity**
- **Found during:** Task 2
- **Issue:** `.claude/settings.local.json` is machine-local and may name series paths
- **Fix:** skipped by `validateHarnessPurity`
- **Committed in:** `18e6619`

**Total deviations:** 3 auto-fixed (2 bugs, 1 missing critical)

## Known limits (for 08-03 and 08-04)

- A committed rename of a snapshot that also edits it is not detected, because the new path has one commit.
- Removing a series and later recreating the same snapshot paths would be flagged, because each path then has more than one commit.
- Renaming a canon note leaves links in older decisions unresolved, and these are reported. In `uat-outline`, decision D-0016 still linked `[[Lantern Company]]` after the rename to Lantern Corps. Whether older decisions should be exempt is an author decision.

## Known Stubs

None.

## Next Phase Readiness

08-03 can call `validateVault(root, { series, only, skipGit })` and `formatValidation(report)` (returns an array of lines). `counts` is keyed by finding code. `validateVault` throws `RangeError` on an unknown check name, which the CLI should turn into exit 2. An unknown `--series` slug is not rejected by the library.

## Self-Check: PASSED

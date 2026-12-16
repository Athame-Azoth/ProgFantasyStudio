---
phase: 08-vault-integrity-tooling
verified: 2026-12-16T17:33:27Z
status: gaps_found
score: 16/18 must-haves verified
gaps:
  - truth: "validateSnapshotImmutability flags any committed baseline or actual snapshot modified in git history or the working tree (ROADMAP criterion 2)"
    status: failed
    reason: "A committed rename plus edit is not detected. git log runs with --no-renames, so the new path has one commit, and the old path is in neither the file walk nor git status. With links updated to the new name, a changed realm_tier on an actual snapshot validates as OK, 0 findings, 0 warnings."
    artifacts:
      - path: "scripts/lib/validate.mjs"
        issue: "validateSnapshotImmutability (lines 424-487) builds candidates from existing and dirty files only, so committed deletions and renames of write-once snapshots are never examined"
    missing:
      - "Flag baseline and actual snapshot paths deleted or renamed away in git history (for example git log --no-renames --diff-filter=D), skipping series folders that no longer exist so that removing a whole throwaway series stays clean"
      - "Git-repo tests for committed rename plus edit, and for committed delete"
  - truth: "validateHarnessPurity flags any content series slug or series/<slug>/ reference leaked into .claude/, _studio/ or scripts/"
    status: partial
    reason: "Only 'series/<slug>/' with a trailing slash and 'series: <slug>' are matched. A wikilink to a series decision note ([[<slug>-D-####-topic]]), a bare slug in prose, and 'series/<slug>' without a trailing slash all pass. This follows the narrower behaviour spec in 08-01 Task 1/2, not the wording of the must-have."
    artifacts:
      - path: "scripts/lib/validate.mjs"
        issue: "SERIES_PATH_RE and SERIES_KEY_RE (lines 494-495)"
    missing:
      - "At least match [[<real-slug>-D-#### links and series/<real-slug> without a trailing slash; decide whether bare slugs are worth the false-positive risk, or record an override accepting the narrow rule"
---

# Phase 8: Vault Integrity Tooling Verification Report

**Phase Goal:** The author can check the whole vault's integrity and see exactly how a character changed between any two snapshots
**Verified:** 2026-12-16T17:33:27Z
**Status:** gaps_found
**Re-verification:** No (initial verification)

## Goal Achievement

### ROADMAP success criteria

| # | Criterion | Status | Evidence |
|---|---|---|---|
| 1 | Schema, duplicate, link/orphan, `as_of` and template checks | VERIFIED | All implemented and called from `validateVault`; tests pass |
| 2 | Flags edits to committed baseline/actual snapshots, and content leaked into the harness | FAILED | Rename plus edit passes clean; purity rule is narrow (see gaps) |
| 3 | `snapshot-diff.mjs` shows tier, stats, abilities, relationships | VERIFIED | Lifecycle tests for baseline to planned and planned to actual pass; every non-metadata snapshot schema field is compared |
| 4 | Clean vault passes with no false positives | VERIFIED (fixture only) | Live vault: 0 findings, but it holds no content series. Lifecycle fixture passes `--strict` |

### Plan must-have truths

| Plan | Truths | Status |
|---|---|---|
| 08-01 | schemas, duplicates, links/orphans, as-of, templates | VERIFIED (5) |
| 08-01 | snapshot immutability | FAILED |
| 08-01 | harness purity | PARTIAL |
| 08-02 | diff categories; axes and character warning; CLI exit codes | VERIFIED (3) |
| 08-03 | CLI flags and exits; `npm run validate`; router under 200 lines (154), 8 commands; `integrity` group | VERIFIED (4) |
| 08-04 | lifecycle fixture; clean harness; diff progressions; author sign-off | VERIFIED (4) |

**Score:** 16/18

The author's approval in 08-VALIDATION.md predates fix `4c4769e`. That fix is checked below.

### Required Artifacts and Key Links

All artifacts in the four plans exist, are substantive and are wired. `gsd-tools` reported two key links unverified; both are tool artefacts. `package.json` does contain `node scripts/validate.mjs` (over-escaped pattern), and the 08-04 link uses bare filenames; REQUIREMENTS.md does mark both IDs Complete.

Data-flow trace: not applicable (command-line tools; behaviour was run directly).

### Behavioral Spot-Checks

| Behavior | Result | Status |
|---|---|---|
| `npm test` | 599 pass, 0 fail | PASS |
| `npm run check` | 265 pass, 0 fail | PASS |
| `sync-types.mjs --check` | in sync | PASS |
| `validate.mjs` on live vault | OK 0 findings, 0 warnings | PASS |
| Usage errors on both CLIs | exit 2 | PASS |
| Edit then commit an actual snapshot | `IMMUTABLE_SNAPSHOT` | PASS |
| Rename, edit, relink, commit an actual snapshot | OK 0 findings | FAIL |
| Delete a linked baseline or actual and commit | only `BROKEN_LINK` / `STALE_AS_OF` | WARN |
| Decision wikilink and bare slug in `_studio/STUDIO.md` | OK 0 findings | FAIL |

Probes ran on temporary vaults built from `scripts/test/lifecycle-series.mjs`. Nothing was written to `series/`.

### Check of fix 4c4769e (placeholder sections)

It does what it says: placeholder to table and table to placeholder print row additions and removals, two different placeholders print no change, and prose starting with "None" is kept.

One side effect (warning, not a gap): any single parenthetical starting `(none` counts as empty. `(none - the sword is sealed)` changed to `(none - the sword was destroyed)` prints `DIFF no changes`. This contradicts the code comment that content is preserved. The harness templates use this parenthetical form for placeholders, so the fix needs it, but a narrower pattern or comparing raw text when both sides are non-identical placeholders would avoid silent loss.

`None recorded yet.` is not treated as a placeholder and diffs as raw lines. The summary documents that limit.

### Requirements Coverage

| Requirement | Plans | Status | Evidence |
|---|---|---|---|
| TLS-01 | 08-01, 08-03, 08-04 | PARTIAL | All check types exist; immutability and purity have the holes above. REQUIREMENTS.md already marks it Complete |
| TLS-02 | 08-02, 08-03, 08-04 | SATISFIED | Library, CLI and tests verified |

No orphaned requirement IDs: REQUIREMENTS.md maps only TLS-01 and TLS-02 to Phase 8, and both are claimed by plans.

### Anti-Patterns Found

No TODO or stub markers in the four tool files, and no file-writing calls.

| File | Item | Severity |
|---|---|---|
| `scripts/lib/validate.mjs` | Wikilinks inside `%% %%` or HTML comments are reported as broken. No harness template emits such comments | Warning |
| `.planning/ROADMAP.md` | Progress table has no Phase 8 row and stale rows for Phases 4-6 | Info |

Decision notes' unresolved links are still reported, as the author decided; not a gap.

### Human Verification Required

None needed to decide the status.

### Gaps Summary

The tools exist, are wired and pass their tests. Criterion 2 is not met: a write-once snapshot can be changed and committed without a finding if it is renamed in the same commit, for instance by renaming in Obsidian, which updates links. The Claude write hook does not cover renames made outside Write/Edit. The purity check is also narrower than its stated must-have. Both fixes are local to `scripts/lib/validate.mjs` and its tests.

---

_Verified: 2026-12-16T17:33:27Z_
_Verifier: Claude (gsd-verifier)_

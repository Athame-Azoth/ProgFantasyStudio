---
phase: 08-vault-integrity-tooling
verified: 2026-12-16T18:30:00Z
status: passed
overrides:
  - must_have: "validateHarnessPurity flags any content series slug or series/<slug>/ reference leaked into .claude/, _studio/, or scripts/"
    reason: "Bare slugs in prose are not matched: a slug can be an ordinary word"
    accepted_by: "Azoth-Athame"
    accepted_at: "2026-12-16T18:08:27Z"
score: 23/24 must-haves verified (1 awaits an author decision)
re_verification:
  previous_status: gaps_found
  previous_score: 16/18
  gaps_closed:
    - "Committed rename or deletion of a baseline or actual snapshot is now reported"
    - "Decision-note links and series/<slug> without a trailing slash are now reported for real series"
  gaps_remaining:
    - "Bare series slug in prose is not flagged (orchestrator choice, not approved by the author)"
  regressions: []
human_verification:
  - test: "Decide whether a bare series slug in prose inside .claude/, _studio/ or scripts/ may go unflagged"
    expected: "Either accept the limit (record an override for the 08-01 harness purity truth) or ask for bare-slug matching"
    why_human: "The orchestrator chose this limit to avoid false positives. The author has not approved it, and ROADMAP criterion 2 says any content reference"
---

# Phase 8: Vault Integrity Tooling Verification Report

**Phase Goal:** The author can check the whole vault's integrity and see exactly how a character changed between any two snapshots
**Verified:** 2026-12-16
**Status:** passed (the author accepted the bare-slug limit after this report; see `overrides`)
**Re-verification:** Yes, after gap closure plan 08-05

## Goal Achievement

### ROADMAP success criteria

| # | Criterion | Status | Evidence |
|---|---|---|---|
| 1 | Schema, duplicate, link/orphan, `as_of` and template checks | VERIFIED | Tests pass; CLI run on the lifecycle vault |
| 2 | Flags edits to committed baseline/actual snapshots, and content leaked into the harness | VERIFIED except one open decision | Rename, edit, relink and commit now gives `IMMUTABLE_SNAPSHOT`; decision link now gives `HARNESS_PURITY`; bare slug in prose is not flagged |
| 3 | `snapshot-diff.mjs` shows tier, stats, abilities, relationships | VERIFIED | Unchanged since initial verification; tests pass |
| 4 | Clean vault passes with no false positives | VERIFIED (fixture only) | Live vault and lifecycle fixture: 0 findings, 0 warnings. The live vault holds no content series |

### Plan must-have truths

| Plan | Result |
|---|---|
| 08-01 (7) | 6 verified. Harness purity is partial: bare slugs, awaiting the author |
| 08-02 (3), 08-03 (4), 08-04 (4) | Verified (regression check) |
| 08-05 (6) | Verified: rename, delete, legitimate states, `STATE.md` reset guard, wider purity, recorded limit |

### Artifacts and key links

All artifacts exist, are substantive and are wired. `seriesHistory` is called from `gitSeriesState` and uses `git log --raw`; `DECISION_LINK_RE` is checked against real series slugs. The `gsd-tools` key-link failures (08-03, 08-04, 08-05) are tool artefacts: an over-escaped pattern, or `from` fields that are not file paths.

### Behavioral Spot-Checks

| Behavior | Result | Status |
|---|---|---|
| `npm test` | 613 pass, 0 fail | PASS |
| `npm run check` | 265 pass, 0 fail | PASS |
| `sync-types.mjs --check` | in sync | PASS |
| `validate.mjs` on live vault | OK 0 findings, 0 warnings | PASS |
| Former gap 1: rename, edit, relink, commit (CLI) | exit 1, `IMMUTABLE_SNAPSHOT` on old path | PASS |
| Former gap 2: decision link in `_studio/` (CLI) | `HARNESS_PURITY` | PASS |
| Bare slug in the same file | not reported | OPEN (author) |

### Probes of the new history logic (temporary repositories outside the vault)

| Case | Result |
|---|---|
| Character folder rename, case-only rename | flagged |
| Delete in a vault that is a subfolder of the repository | flagged |
| Series removed then recreated (subfolder vault); removed then reverted | clean |
| Edit after that revert | flagged |
| Snapshot edit or delete on a side branch, then merged | flagged |
| `log.showroot=false`, `diff.renames=true` | still flagged |
| Deletion made only inside a merge commit | not seen (recorded limit) |
| Series folder renamed | old history not carried over (recorded limit) |
| Unrelated side branch adds and removes files under the same slug, then is merged into main | **missed**, see warning 1 |

Purity probes: flagged for `[[slug-D-####...`, embeds, `series/<slug>` with or without slash or punctuation, and `series: <slug>`. Clean for longer or hyphenated slugs sharing a prefix or suffix, `demo`, `_probe`, placeholders, `series/ACTIVE.md` and unknown series without a slash.

### Requirements Coverage

| Requirement | Plans | Status | Evidence |
|---|---|---|---|
| TLS-01 | 08-01, 08-03, 08-04, 08-05 | SATISFIED, pending the bare-slug decision | All check types exist and the two gaps are closed |
| TLS-02 | 08-02, 08-03, 08-04 | SATISFIED | Library, CLI and tests |

No orphaned requirement IDs.

### Warnings (none blocks the goal)

1. **Merge can drop main's history.** `seriesHistory` marks a slug removed by position in the log, not by ancestry. If a side branch that never had the series (or deleted it) has a commit leaving `series/<slug>` empty, and also changes something else under `series/`, merging it into main made a snapshot with two committed versions validate clean. It needs a same-slug folder emptied on a side branch, which is unlikely for a solo author, though the repository has 30 merge commits. Not listed in the recorded limits. A fix would be to skip only ancestors of the removing commit.
2. **`(none ...)` parentheticals** still diff as empty in `snapshot-diff.mjs`, so a change between two such sentences prints no difference (carried over).
3. **Hyphenated words** such as `time-series/decay/` in a harness file are reported as `HARNESS_PURITY`. This comes from the older trailing-slash rule.
4. Purity does not match `series\<slug>`, a different letter case, or `[[decisions/<slug>-D-####...`.
5. Wikilinks inside comments are still reported as broken (carried over).
6. ROADMAP progress rows for Phases 4-6 are stale (info).

The author's sign-off in 08-VALIDATION.md predates the placeholder fix and plan 08-05.

### Human Verification Required

**Bare series slug in prose.** Harness purity reports paths, `series:` keys and decision links, but not a sentence such as "the <slug> series". The orchestrator chose this; you have not approved it.

To accept it, add to this frontmatter with your name and the time:

```yaml
overrides:
  - must_have: "validateHarnessPurity flags any content series slug or series/<slug>/ reference leaked into .claude/, _studio/, or scripts/"
    reason: "Bare slugs in prose are not matched: a slug can be an ordinary word"
    accepted_by: "<author>"
    accepted_at: "<ISO timestamp>"
```

---

_Verifier: Claude (gsd-verifier)_

---
phase: 05-characters-snapshot-archive-and-interviews
verified: 2026-12-13T00:00:00Z
status: passed
score: 5/5 must-haves verified
---

# Phase 5: Characters, Snapshot Archive, and Interviews Verification Report

**Phase Goal:** Every character is a statted RPG entity with an immutable, queryable history, and the author can talk to any character as of a specific point in that history.
**Verified:** 2026-12-13
**Status:** passed
**Re-verification:** No, initial verification

## Goal Achievement

### Observable Truths (ROADMAP success criteria; plan must_haves roll up into these)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Statted sheets for MC, heroines and supporting cast using facet sheet-fields, via Claude or a Templater template; each sheet shows `as_of` and snapshot history | VERIFIED | `promote/cast.md` (head sheet plus baseline, `as_of`, `## Snapshot history`), linked from `promote/SKILL.md` and `direct.md`. Both templates exist and render-and-lint tests pass. The character schema lists the facet character fields and `stat_*`. UAT approved. |
| 2 | `/pfs:snapshot` freezes by in-world time, book/chapter, track; baseline and actual cannot be rewritten; planned get numbered revisions | VERIFIED | `snapshot/SKILL.md`; `cast.mjs` `snapshotFileName`/`nextRevision`; `guard-snapshot.mjs` wired as PreToolUse. Spot-check: Edit of a fixture baseline denied, Write of a new `_r2` allowed, Edit of the head sheet allowed. UAT produced a planned `_r2` and an actual snapshot that moved the head sheet. |
| 3 | Dashboard shows cast by tier, latest snapshots, open questions, gate status; as-of query answers correctly | VERIFIED (one warning) | Skeleton and apecore have `dashboard.base` with five views and `queries/as-of.md`. A mock-dv test compares the block with `resolveAsOf`. The installed Dataview 0.5.68 resolves frontmatter links to full paths, which the block relies on. Rendering approved by the author. |
| 4 | `/pfs:interview` as of a named snapshot, knowledge limited to it, step out at any time, non-canon by default | VERIFIED (author approval) | `interview/SKILL.md` and `grounding.md` (time filter, knowledge tiers, `((...))`/`OOC:`, `end interview`, `status: draft` session). UAT steps 9-10 approved; proposals held `Ruling: open`. |
| 5 | G4 Cast checklist in `/pfs:status`, including an MC-independent cast; relationships queryable | VERIFIED | `core-cast.md` CA-01..CA-05; `readiness --series apecore --gate G4` prints 5 MISSING items; `status/SKILL.md` runs `canon-query cast`; Relationships Bases view and `mirrorReport`. |

**Score:** 5/5 truths verified

### Required Artifacts

`gsd-tools verify artifacts` passed for every artifact in all 11 plans. Manual wiring checks:

| Artifact | Status | Details |
|----------|--------|---------|
| `scripts/lib/cast.mjs` | VERIFIED | Used by `canon-query` (`snapshot-name`, `as-of`, `cast`) |
| `scripts/guard-snapshot.mjs` | VERIFIED | Exec-form PreToolUse entry in `.claude/settings.json` |
| `_studio/checklists/core-cast.md` | VERIFIED | Loaded by `readiness.mjs` |
| `_studio/schemas/query.md`, `character.md`, `snapshot.md` | VERIFIED | Registry and lint tests pass |
| `_studio/templates/character-full.md`, `character-line.md` | VERIFIED | `templates_folder` points at `_studio/templates` |
| `snapshot/SKILL.md`, `interview/SKILL.md`, `interview/grounding.md`, `promote/cast.md` | VERIFIED | Linked and routed |
| `_studio/skeleton/SKELETON.md`, apecore `dashboard.base` and `queries/as-of.md` | VERIFIED | Present |
| `.obsidian/plugins/dataview/data.json` | VERIFIED | Tracked, `enableDataviewJs: true` |

### Key Link Verification

Router rows in `pfs-core.md` (142 lines) reach character creation, `/pfs:snapshot`, `/pfs:interview` and the as-of query. All links are wired.

`gsd-tools verify key-links` reported several failures. These are tool limitations: the plans use prose or globs in `from`, and some regex patterns are double-escaped. The links were confirmed by reading the files, running the CLI and the passing tests.

### Data-Flow Trace (Level 4)

| Artifact | Source | Status |
|----------|--------|--------|
| As-of block and `canon-query as-of` | Frontmatter of `series/<slug>/cast/**` | FLOWING (fixture at years 0, 3, 9 returned none, baseline, actual) |
| Bases views | Frontmatter of character, snapshot and state notes | FLOWING, except apecore `open_questions` (see warnings) |
| G4 report | Checklists and canon `covers` | FLOWING |

### Behavioral Spot-Checks

| Behavior | Result | Status |
|----------|--------|--------|
| `npm test` | 430/430 | PASS |
| `node scripts/check-foundation.mjs` | 210/210 | PASS |
| Guard denies baseline Edit, allows `_r2` Write and head-sheet Edit | As expected | PASS |
| As-of over a two-snapshot fixture | As expected | PASS |
| `snapshot-name`, `cast`, `as-of`, `readiness --gate G4` on apecore | Expected output for an empty cast | PASS |

### Requirements Coverage

All ten IDs appear in PLAN frontmatter. No orphaned requirements.

| Requirement | Source Plans | Status | Evidence |
|-------------|--------------|--------|----------|
| CHR-01 | 01, 07, 08, 10, 11 | SATISFIED | Truth 1 |
| CHR-02 | 02, 09, 11 | SATISFIED | Truth 2 |
| CHR-03 | 02, 03, 09, 11 | SATISFIED | Truth 2 |
| CHR-04 | 01, 05, 08, 09, 11 | SATISFIED | `as_of`, history list, `headSync` |
| CHR-05 | 05, 08, 10, 11 | SATISFIED | Relationship fields, view, mirrors |
| CHR-06 | 01, 05, 06, 10, 11 | SATISFIED | Truth 3 |
| CHR-07 | 01, 02, 06, 10, 11 | SATISFIED | Truth 3 |
| CHR-08 | 01, 09, 10, 11 | SATISFIED | Truth 4 |
| CHR-09 | 07, 11 | SATISFIED | Character templates only, per author decision D-24 |
| CHR-10 | 04, 10, 11 | SATISFIED | Truth 5 |

### Anti-Patterns Found

No TODO, FIXME or placeholder markers in the phase's scripts, skills or templates.

| File | Issue | Severity | Impact |
|------|-------|----------|--------|
| `series/apecore/STATE.md` | No `open_questions` key, though the body has 3 open questions | Warning | The dashboard's open-questions column is blank for the existing series until the next `/pfs:promote`, which adds the key (`promote/SKILL.md`). `openQuestionsDrift` returns null when the key is absent, so `/pfs:status` does not flag it. |
| `.planning/REQUIREMENTS.md` | CHR-01, 04, 05, 06, 08, 09 still unchecked and "Pending" | Info | Traceability needs updating at phase close |

### Human Verification Required

None outstanding. The author ran the eleven-step UAT and approved it (05-11-SUMMARY.md). This covers the guard refusal, Bases and Dataview rendering, dialogue behaviour and `/pfs:status` output. The throwaway series is gone, so that evidence cannot be re-checked.

The live Templater run used `character-line` only (as the test script specified). `character-full.md` is covered by the automated render-and-lint test, not by a live Obsidian run.

### Gaps Summary

No gaps block the phase goal.

---

_Verified: 2026-12-13_
_Verifier: Claude (gsd-verifier)_

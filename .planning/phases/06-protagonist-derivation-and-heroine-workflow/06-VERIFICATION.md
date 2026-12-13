---
phase: 06-protagonist-derivation-and-heroine-workflow
verified: 2026-12-13T00:00:00Z
status: passed
score: 5/5 must-haves verified
---

# Phase 6: Protagonist Derivation and Heroine Workflow Verification Report

**Phase Goal:** The author can derive the MC, conflict, and stakes from the finished world, and develop distinct heroines with their own agency whose bonds with the MC are placed in the story.
**Verified:** 2026-12-13
**Status:** passed
**Re-verification:** No (initial verification)

## Goal Achievement

### Observable Truths (ROADMAP success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `/pfs:protagonist` proposes MC, conflict and stakes options tied to named fault lines and exploits; warns on incomplete G1-G4 and proceeds | VERIFIED | `protagonist/SKILL.md` steps 2-7: readiness run for G1-G4, "then PROCEED", canon inventory of fault lines and exploits, 2-4 bundles with `NO BACKING` marks. `promote/premise.md` writes the premise note, MC sheet and baseline and sets `phase: protagonist`. Live UAT row approved. |
| 2 | Plain-language heroine capture, then audition and interview, to a statted sheet with snapshots, path, want, wound, goal, faction | VERIFIED | Router rows in `pfs-core.md`; `interview/SKILL.md` step 1 branches to `audition.md`; `promote/heroine.md` requires want, wound, goal, faction, path and writes note, sheet and baseline in one confirmation. A heroine sheet without faction is reported by lint. |
| 3 | Introductions and bond stages placed in the story structure, paced by heat and heroine pacing in STATE | VERIFIED | `bond_at_N`/`bond_arc_N` patterns in the schema; `heroine.md` section 2 applies preset and heat; `composition.md` and `direct.md` set them decision first; `canon-query roadmap` printed settings, story order and per-heroine stages on a fixture. |
| 4 | Roster check flags overlap in role, personality or arc, and lost agency after bonding | VERIFIED | `scripts/lib/roster.mjs` flags exact matches and gaps, including a missing `## After commitment`. `heroine.md` section 6 has Claude judge voice, arc and post-bond agency with 1-2 fixes (D-16). Fixture run gave OVERLAP, then WAIVED after a waiver decision, then skipped without the harem facet. |
| 5 | Incomplete G5 offers fill the gap, continue as draft, or record an override | VERIFIED | `gates.md` "Planning past an incomplete G5"; linked from `outline/SKILL.md` and `pfs-core.md`. Live UAT row approved. |

**Score:** 5/5 truths verified

### Required Artifacts

`gsd-tools verify artifacts` passed for all nine plans (18 of 18). The main artifacts were also read directly and are substantive and wired.

| Artifact | Status |
|----------|--------|
| `_studio/schemas/premise.md`, `heroine.md`, `state.md`, `_fields.md` | VERIFIED |
| `_studio/checklists/core-protagonist.md` (PC-01..07), harem `checklist.md` (HM items retagged G5, HM-10 added, HM-07 at G2) | VERIFIED |
| `scripts/lib/roster.mjs`, `scripts/canon-query.mjs` (`roster`, `roadmap`) | VERIFIED |
| `scripts/lib/readiness.mjs` and `scripts/readiness.mjs` (G5 in default gates) | VERIFIED |
| `.claude/skills/pfs/skills/protagonist/SKILL.md`, `interview/audition.md`, `promote/premise.md`, `promote/heroine.md`, `promote/gates.md` | VERIFIED |
| `_studio/skeleton/SKELETON.md` (folders, pacing key, Heroine roadmap view) | VERIFIED |

### Key Link Verification

`gsd-tools verify key-links` reported most links as unverified. This is a tool limitation: the `from`/`to` values are descriptive strings, or the patterns are escaped YAML. Each link was checked by hand.

| Link | Status |
|------|--------|
| `promote/SKILL.md` to `premise.md` and `heroine.md` | WIRED |
| `protagonist/SKILL.md` to readiness `--gate G1,G2,G3,G4` | WIRED |
| `premise.md` and `heroine.md` to `cast.md` | WIRED |
| `interview/SKILL.md` to `audition.md` | WIRED |
| `direct.md` `roster-waiver` to `waivedPairs` | WIRED (exercised) |
| `outline/SKILL.md` to `gates.md`; `status/SKILL.md` to `canon-query roster` | WIRED |
| heroine schema patterns to `_fields.md`; `exempt_full` to `frontmatter.mjs` | WIRED (exercised) |

### Behavioral Spot-Checks

| Behavior | Result | Status |
|----------|--------|--------|
| `node --test scripts/test/*.test.mjs` | 480 pass, 0 fail | PASS |
| `node scripts/check-foundation.mjs` | 234 passed, 0 failed | PASS |
| `node scripts/sync-types.mjs --check` | in sync | PASS |
| Fixture: roster overlap, waiver, non-harem skip, love-interest advisory | as expected | PASS |
| Fixture: G5 report, 16 items with harem, 7 without | as expected | PASS |
| Fixture: roadmap order, settings and stages | as expected | PASS |
| Fixture: lint of bad `bond_at_3`, bad pacing value, heroine without faction; MC without faction | reported; reported; reported; not reported | PASS |

Fixtures were built outside the vault, in the session scratchpad.

### Requirements Coverage

All eight IDs appear in plan frontmatter. REQUIREMENTS.md maps no other ID to Phase 6, so none is orphaned. The checkboxes and table rows are still unticked and "Pending", deliberately, until phase completion.

| Requirement | Source Plans | Status |
|-------------|--------------|--------|
| HER-01 | 06-06, 06-08, 06-09 | SATISFIED |
| HER-02 | 06-07, 06-08, 06-09 | SATISFIED |
| HER-03 | 06-01, 06-02, 06-07, 06-09 | SATISFIED |
| HER-04 | 06-01, 06-02, 06-04, 06-07, 06-09 | SATISFIED |
| HER-05 | 06-01, 06-04, 06-05, 06-07, 06-09 | SATISFIED |
| HER-06 | 06-04, 06-07, 06-08, 06-09 | SATISFIED |
| HER-07 | 06-01, 06-05, 06-07, 06-09 | SATISFIED |
| HER-08 | 06-03, 06-08, 06-09 | SATISFIED |

### Anti-Patterns Found

No TODO, FIXME or "not yet implemented" markers in the Phase 6 scripts or the protagonist, interview, promote and status skills. `/pfs:outline` is still a stub, which is expected (Phase 7).

### Human Verification

None outstanding. The author ran the live acceptance on a throwaway series and approved it (06-VALIDATION.md). That series was deleted afterward, so its files were not re-inspected.

### Notes (non-blocking)

- The new-series facet menu fix (commit dfce1f4) was not re-run live. The next `/pfs:new-series` will show whether the terminal output is clean.
- Until Phase 7, the G5 three-choice behavior applies only through the outline stub and bond or plot-beat requests.
- A series created before this phase gets the Heroine roadmap dashboard view only on request; `canon-query roadmap` works regardless.

---

_Verifier: Claude (gsd-verifier)_

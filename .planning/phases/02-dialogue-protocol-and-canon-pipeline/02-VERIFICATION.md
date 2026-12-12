---
phase: 02-dialogue-protocol-and-canon-pipeline
verified: 2026-12-12T00:00:00Z
status: passed
score: 5/5 success criteria verified (8/8 plan must-have sets, 8/8 requirements)
re_verification: false
---

# Phase 2: Dialogue Protocol and Canon Pipeline Verification Report

**Phase Goal:** The author can hold dialogue sessions with Claude in which nothing becomes canon until the author promotes it, and settled decisions survive `/compact` and session ends.
**Verified:** 2026-12-12
**Status:** passed
**Re-verification:** No (initial verification)

## Goal Achievement

### Observable Truths (ROADMAP Phase 2 Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `/pfs:new-series` creates a skeleton with `STATE.md` and series `CLAUDE.md`, marks it active, and a new session's first reply reflects STATE and recent decisions | VERIFIED | `new-series/SKILL.md` (44 lines) reads `_studio/skeleton/SKELETON.md` and edits `series/ACTIVE.md`. Live output: `series/apecore/` and `series/empty/` both have STATE.md, CLAUDE.md, parking/PARKING.md and .gitkeep folders, and their STATE.md files lint clean. SessionStart hook (`startup\|resume\|clear\|compact\|fork`, exec form) was run with `source: compact`: it returned the Status line, STATE summary, recent decisions and rejected/parked list, then exited 0. pfs-core.md tells Claude to open its first reply with the Status line. |
| 2 | After a brainstorm, a session note holds numbered proposals, none canon | VERIFIED | `series/apecore/sessions/2026-12-12-brainstorm-system-origin.md`: `type: session`, `status: draft`, proposals P1 to P12 plus P3a in `### P<n>:` + `Ruling:` grammar. The session schema allows only `draft`. |
| 3 | `/pfs:promote` accepts, rejects, parks or revises each proposal; decisions come before canon, and canon edits link back | VERIFIED | Live data has 13 decisions `apecore-D-0001..0013`: 1 rejected, 3 accepted (canon), 9 parked (idea), plus revise P3 -> P3a -> accepted D-0004. Lint enforces the outcome/status pairing, and all 13 lint clean. STATE `## Established` links D-0003..D-0005 and `last_decision: "D-0005"`. D-0005 has no `session` field, which matches the `--direct` path. SKILL.md has a "never edit canon before its decision exists" rule and links direct.md and impact.md. |
| 4 | A re-raised rejected/parked idea gets a citation, not a re-proposal; after an upstream canon change Claude lists downstream notes, with only a metadata `needs_review` flag allowed | VERIFIED | In the session log, a re-proposal check flagged the overlap with rejected D-0001 ("Re-proposal check: overlaps rejected D-0001"). P12 was raised explicitly as "Revisit D-0001", and its decision D-0013 has `sources: [[apecore-D-0001-...]]`. The hook injects the "Recently rejected/parked" list. impact.md allows frontmatter-only `needs_review: true` + appended `review_reason`. The `findImpact` unit tests pass. `canon-query impact` on STATE returns 0 downstream notes (correct: no world/system notes exist yet). |
| 5 | An early plot idea can go in a parking lot and stays out of canon and world-first ordering | VERIFIED | `parking` schema (statuses idea/rejected/superseded, `idea_kind`). 11 parking notes, all `status: idea`, including heroine concept `female-orangutan-uplift.md`. PARKING.md has a Bases view filtered by `file.inFolder` + `type == "parking"` and says parked ideas do not count toward gates. |

**Score:** 5/5 truths verified

### Plan must-haves (summary)

| Plan | Must-haves | Status | Notes |
|------|------------|--------|-------|
| 02-01 | Per-type statuses, decision outcome/status pairing, STATE linted, ACTIVE/PARKING excluded | VERIFIED | Linting every note under series/ found STATE.md files checked; ACTIVE.md, PARKING.md, CLAUDE.md and SERIES-INDEX.md skipped; all decisions clean |
| 02-02 | canon.mjs + canon-query (next-id, open, impact, check-name, summary), read-only | VERIFIED | `next-id` -> D-0014 (max+1 with slug prefix), `open` -> 0, `summary` and `impact` run; unit tests pass |
| 02-03 | Registry: parking + state types, needs_review/review_reason, session grammar, D-23 filenames, types.json | VERIFIED | `sync-types --check`: in sync; check-foundation canon checks for D-23 docs pass |
| 02-04 | SessionStart hook, Status line, rejected/parked titles, never blocks, narrow permission | VERIFIED | Hook output checked live; `permissions.allow` is only `Bash(node scripts/canon-query.mjs *)` |
| 02-05 | SKELETON.md, ACTIVE.md, real new-series, parking Bases index, no CLAUDE.md under _studio | VERIFIED | check-foundation canon checks pass; 2 live series created from it |
| 02-06 | Promote batch + walk, decisions first, single confirm, sources, decline -> parked, impact, --direct, commit offer | VERIFIED | SKILL.md 101 lines (<150); direct.md, impact.md present and linked; commit only on yes (line 92/100) |
| 02-07 | pfs-core procedures (Session logging, Re-proposal check, Series switch, Recall, Review flags, Status line), CAN-07/SC4 reworded, check-foundation canon group | VERIFIED | pfs-core.md 120 lines (<200), all procedures present; `--only canon` 28/28 |
| 02-08 | Suite green; live UAT approved | VERIFIED | 177/177 tests, 127/127 foundation, 28/28 canon; 02-VALIDATION.md `status: approved`, `nyquist_compliant: true`; author approved UAT 2026-12-12 |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| `.claude/settings.json` | `scripts/session-start.mjs` | exec-form `node` + `${CLAUDE_PROJECT_DIR}` arg | WIRED |
| `session-context.mjs` | `canon.mjs` | ESM import | WIRED (live hook output) |
| `canon-query.mjs` | `canon.mjs` | ESM import | WIRED (CLI runs) |
| `frontmatter.mjs` | `registry.types[type].statuses` | lintNote status check | WIRED (tests + live lint) |
| `promote/SKILL.md` | `canon-query.mjs open/next-id/check-name`, direct.md, impact.md | Bash + relative links | WIRED |
| `new-series/SKILL.md` | SKELETON.md, ACTIVE.md | Read/Write/Edit steps | WIRED (live series produced) |
| `pfs-core.md` | Status line injection, `_studio/schemas/session.md` | rule text | WIRED |
| `_fields.md` | `.obsidian/types.json` | sync-types | WIRED (in sync) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Full suite | `npm test` | 177 pass, 0 fail | PASS |
| Foundation | `node scripts/check-foundation.mjs` | 127 passed, 0 failed | PASS |
| Canon group | `check-foundation.mjs --only canon` | 28 passed | PASS |
| Types sync | `sync-types.mjs --check` | in sync | PASS |
| Hook after compact | stdin `{"source":"compact"}` -> `session-start.mjs` | Valid SessionStart JSON with Status line, rc 0 | PASS |
| Next ID | `canon-query next-id --series apecore` | D-0014 | PASS |
| Open proposals | `canon-query open --series apecore` | 0 (all ruled) | PASS |
| Impact | `canon-query impact --series apecore --note series/apecore/STATE.md` | 0 downstream | PASS |
| Live content lint | lintNote over every note in series/ | all in-scope notes clean | PASS |

### Requirements Coverage

| Requirement | Source Plans | Status | Evidence |
|-------------|--------------|--------|----------|
| CAN-01 | 01, 03, 05, 08 | SATISFIED | new-series skill + SKELETON + ACTIVE.md; live series |
| CAN-02 | 04, 07, 08 | SATISFIED | SessionStart hook on all 5 sources; Status-line rule; ACTIVE+STATE fallback |
| CAN-03 | 02, 03, 07, 08 | SATISFIED | Session logging rule + grammar; live session note with P1..P12 |
| CAN-04 | 01, 02, 03, 06, 08 | SATISFIED | promote skill; 13 live decisions; STATE links decisions |
| CAN-05 | 02, 04, 06, 07, 08 | SATISFIED | Rejected/parked decisions kept; hook injects them; live re-proposal check cited D-0001 |
| CAN-06 | 01, 03, 07, 08 | SATISFIED | Canon ladder + per-type statuses enforced by lint |
| CAN-07 | 02, 03, 06, 07, 08 | SATISFIED | impact.md metadata-only flag/clear; findImpact tested; requirement text reworded |
| CAN-08 | 03, 05, 06, 07, 08 | SATISFIED | parking type, PARKING.md Bases index, live heroine/system parking notes |

No orphaned requirements: REQUIREMENTS.md maps exactly CAN-01..CAN-08 to Phase 2, and all appear in plan frontmatter.

### Anti-Patterns Found

None blocking. No stubs remain in the new-series or promote skills, and the check-foundation real-skill checks pass.

### Informational Notes (not gaps)

- `series/ACTIVE.md` points to `empty`, a blank series the author created after the UAT. The hook and `summary` therefore report `empty` as active. This is author content; to resume ApeCore, say "switch to apecore".
- The impact pass's flag/clear Edit path (`needs_review` / `review_reason`) was not exercised on real notes, because no world or system canon notes link to anything yet. `canon-query impact` correctly returns 0. The scanning logic is unit-tested, and the author approved UAT step 6. Expect it to see real use in Phase 4.
- The live parking lot has a heroine note but no `idea_kind: plot` note. The plot path uses the same parking schema and router procedure.
- `canon-query summary --series apecore` reports `last: D-0013` (latest decision of any outcome), while STATE `last_decision` is `D-0005` (last canon-changing decision). This is consistent with how each field is defined, but the two can read differently.

### Human Verification Required

None outstanding. The live-session UAT (02-08 Task 2, steps 1-10) was run and approved by the author on 2026-12-12.

### Gaps Summary

No gaps. Every success criterion, plan must-have and requirement has implementation evidence, plus real content from the author's live session.

---

_Verified: 2026-12-12_
_Verifier: Claude (gsd-verifier)_

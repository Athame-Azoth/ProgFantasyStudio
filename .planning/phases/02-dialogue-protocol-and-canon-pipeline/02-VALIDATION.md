---
phase: 2
slug: dialogue-protocol-and-canon-pipeline
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-12-11
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test` (Node 24.6.0) with `node:assert/strict` |
| **Config file** | none; `package.json` script `node --test "scripts/test/*.test.mjs"` |
| **Quick run command** | `node --test scripts/test/canon.test.mjs scripts/test/session-start.test.mjs && node scripts/check-foundation.mjs --only canon` |
| **Full suite command** | `npm test && node scripts/check-foundation.mjs && node scripts/sync-types.mjs --check` |
| **Estimated runtime** | ~10 seconds |

---

## Sampling Rate

- **After every task commit:** Run the quick run command
- **After every plan wave:** Run the full suite command
- **Before `/gsd:verify-work`:** Full suite must be green, plus the manual UAT script below
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

Task IDs are filled in by the planner. Requirement → test mapping (from 02-RESEARCH.md Validation Architecture):

| Requirement | Behavior | Test Type | Automated Command | File Exists | Status |
|-------------|----------|-----------|-------------------|-------------|--------|
| CAN-01 | SKELETON.md bodies lint clean after substitution; series CLAUDE template < 60 lines; ACTIVE.md excluded + H1; new-series SKILL.md not a stub | unit + structural | `node --test scripts/test/skeleton.test.mjs`; `node scripts/check-foundation.mjs --only canon` | ❌ W0 | ⬜ pending |
| CAN-02 | Hook output: Status line, counts, recent rejected/parked, < 8,000 chars, exit 0; missing ACTIVE; bad slug; malformed stdin; `source: compact` | integration (spawn) | `node --test scripts/test/session-start.test.mjs` | ❌ W0 | ⬜ pending |
| CAN-02 | settings.json SessionStart exec form, matcher `startup\|resume\|clear\|compact` | structural | `check-foundation --only canon` | ❌ W0 | ⬜ pending |
| CAN-03 | `parseProposals` (P#, P#a, Ruling values, missing = open); session `status: canon` rejected by lint | unit | `node --test scripts/test/canon.test.mjs scripts/test/frontmatter.test.mjs` | ❌ / ✅ extend | ⬜ pending |
| CAN-04 | `nextDecisionId`; `canon-query open`; outcome↔status pairing lint; promote SKILL.md has `$ARGUMENTS`, `--direct`, linked support files exist | unit + structural | `node --test scripts/test/canon.test.mjs`; `check-foundation --only canon` | ❌ W0 | ⬜ pending |
| CAN-05 | Hook lists recent rejected/parked titles | integration | `node --test scripts/test/session-start.test.mjs` | ❌ W0 | ⬜ pending |
| CAN-06 | Every schema `statuses` ⊆ ladder; all content types allow `needs_review`/`review_reason`; unknown status rejected | unit | `node --test scripts/test/schemas.test.mjs` | ✅ extend | ⬜ pending |
| CAN-07 | `findImpact` link forms, case-insensitive, `affects` union, sessions/decisions excluded, baseline/actual snapshots not flaggable | unit | `node --test scripts/test/canon.test.mjs` | ❌ W0 | ⬜ pending |
| CAN-07 | REQUIREMENTS CAN-07 and ROADMAP SC4 reworded for metadata-only flag | structural | `check-foundation --only canon` | ❌ W0 | ⬜ pending |
| CAN-08 | parking schema loads; fixture lints clean; PARKING.md excluded with a `base` block filtering `type == "parking"` | unit + structural | `node --test scripts/test/schemas.test.mjs scripts/test/skeleton.test.mjs` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `scripts/test/canon.test.mjs`: nextDecisionId, parseProposals, findImpact, basename collision
- [ ] `scripts/test/session-start.test.mjs`: hook spawn tests
- [ ] `scripts/test/skeleton.test.mjs`: SKELETON.md fenced bodies, substituted and linted
- [ ] Extend `scripts/test/frontmatter.test.mjs` and `scripts/test/schemas.test.mjs`
- [ ] `check-foundation.mjs` `canon` group

Fixtures are inline strings in temp dirs (`fs.mkdtempSync(os.tmpdir())`), never `.md` files in the vault.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `/pfs:new-series` creates folder + files and updates ACTIVE.md | CAN-01 | Interactive skill | Run the command, answer title/slug/logline, inspect `series/<slug>/` |
| First reply in a new session / after `/compact` starts with the Status line | CAN-02 | Needs a live session | Start a session, ask anything; run `/compact`, ask again |
| Brainstorm opens a session note with numbered proposals, none canon | CAN-03 | Dialogue behavior | Brainstorm a topic, open `sessions/` |
| Batch verdict, revise, single canon confirm, `sources` backlinks | CAN-04 | Dialogue behavior | `/pfs:promote` with "accept 1, reject 2, park 3, revise 4" |
| Re-raising a rejected idea gets a D-#### citation | CAN-05 | Dialogue behavior | Propose the rejected idea again |
| Impact list in chat + `needs_review` flags only | CAN-07 | Dialogue behavior | Accept a change to an upstream canon note with backlinks |
| Parking lot Bases view shows parked notes | CAN-08 | Obsidian rendering | Open `PARKING.md` in Obsidian |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending

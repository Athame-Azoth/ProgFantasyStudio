---
phase: 2
slug: dialogue-protocol-and-canon-pipeline
status: draft
nyquist_compliant: true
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

Task IDs filled in by the planner (2026-12-11). The quick run command needs Plans 02-02, 02-04 and 02-07; before they land, use the per-task command in the table.

| Task ID | Requirement | Behavior | Test Type | Automated Command | File Exists | Status |
|---------|-------------|----------|-----------|-------------------|-------------|--------|
| 02-01-T1 | CAN-06 | loadRegistry parses per-type `statuses`; bad status in list is an error | unit | `node --test scripts/test/schemas.test.mjs` | ✅ extend | ⬜ pending |
| 02-01-T2 | CAN-06, CAN-04, CAN-01 | Per-type status lint; decision outcome↔status pairing; STATE.md in scope; ACTIVE/PARKING excluded | unit | `npm test` | ✅ extend | ⬜ pending |
| 02-02-T1 | CAN-03, CAN-04, CAN-05, CAN-07 | `nextDecisionId` (D-23 names), `parseProposals`, `findImpact` link forms, snapshot/superseded not flaggable, collisions, status line | unit | `node --test scripts/test/canon.test.mjs` | ❌ W0 (created in task) | ⬜ pending |
| 02-02-T2 | CAN-04, CAN-07 | canon-query next-id / open / impact / check-name / summary; usage errors exit 2 | integration (spawn) | `node --test scripts/test/canon.test.mjs` | ❌ W0 (created in task) | ⬜ pending |
| 02-03-T1 | CAN-08, CAN-01, CAN-07 | parking + state types load; new fields; types.json in sync | unit | `node --test scripts/test/schemas.test.mjs scripts/test/frontmatter.test.mjs && node scripts/sync-types.mjs --check` | ✅ extend | ⬜ pending |
| 02-03-T2 | CAN-06, CAN-07 | All content types allow needs_review/review_reason; session [draft], decision statuses | unit | `npm test` | ✅ extend | ⬜ pending |
| 02-03-T3 | CAN-03, CAN-04 | Session grammar, D-23 filenames documented; examples lint clean | unit + structural | `npm test && node scripts/check-foundation.mjs` | ✅ | ⬜ pending |
| 02-04-T1 | CAN-02, CAN-05 | Hook output: Status line, counts, recent rejected/parked, < 8,000 chars, exit 0; missing ACTIVE; bad slug; malformed stdin; `source: compact`/`fork` | integration (spawn) | `node --test scripts/test/session-start.test.mjs` | ❌ W0 (created in task) | ⬜ pending |
| 02-04-T2 | CAN-02 | settings.json SessionStart exec form, matcher `startup\|resume\|clear\|compact\|fork` (D-26); only `Bash(node scripts/canon-query.mjs *)` allowed (D-27) | structural | node one-liner + `check-foundation --only hooks,style` | ✅ | ⬜ pending |
| 02-05-T1 | CAN-01, CAN-08 | SKELETON.md bodies lint clean after substitution; CLAUDE template < 60 lines; PARKING base block filters `type == "parking"`; no CLAUDE.md under _studio | unit | `node --test scripts/test/skeleton.test.mjs` | ❌ W0 (created in task) | ⬜ pending |
| 02-05-T2 | CAN-01 | ACTIVE.md shape; new-series SKILL.md not a stub | unit + structural | `node --test scripts/test/skeleton.test.mjs && check-foundation --only plugin,layout` | ✅ | ⬜ pending |
| 02-06-T1 | CAN-04, CAN-05, CAN-08 | promote SKILL.md has `$ARGUMENTS`, `--direct`, linked support files, < 150 lines | structural | node one-liner + `check-foundation --only plugin` | ✅ | ⬜ pending |
| 02-06-T2 | CAN-07, CAN-04 | direct.md / impact.md contain the flag, append and never-flag rules | structural | node one-liner + `check-foundation --only plugin` | ✅ | ⬜ pending |
| 02-07-T1 | CAN-02, CAN-03, CAN-05, CAN-08 | pfs-core router procedures; Phase 1 needles kept; < 200 lines | structural | `check-foundation --only rules,plugin` | ✅ | ⬜ pending |
| 02-07-T2 | CAN-07 | REQUIREMENTS CAN-07 and ROADMAP SC4 reworded for metadata-only flag | structural | `grep -n metadata-only` | ✅ | ⬜ pending |
| 02-07-T3 | all | `canon` group verifies every Phase 2 artifact + harness purity | structural | `node scripts/check-foundation.mjs --only canon` | ❌ W0 (created in task) | ⬜ pending |
| 02-08-T1 | all | Full suite green | full | `npm test && node scripts/check-foundation.mjs && node scripts/sync-types.mjs --check` | ✅ | ⬜ pending |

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

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (each test file is created by the TDD task that needs it)
- [x] No watch-mode flags
- [ ] Feedback latency < 15s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending

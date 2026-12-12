---
phase: 4
slug: world-and-system-workflows-with-readiness-gates
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-12-12
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test` (built-in, Node 24.6.0) + `node:assert/strict` |
| **Config file** | none; `package.json` script `"test": "node --test \"scripts/test/*.test.mjs\""` |
| **Quick run command** | `node --test scripts/test/<touched>.test.mjs` plus `node scripts/check-foundation.mjs --only <group>` |
| **Full suite command** | `npm test && node scripts/check-foundation.mjs && node scripts/sync-types.mjs --check` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run the quick run command for the touched test file and foundation group
- **After every plan wave:** Run `npm test && node scripts/check-foundation.mjs`
- **Before `/gsd:verify-work`:** Full suite must be green, plus manual UAT on a throwaway `uat-*` series
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

Filled in by the planner and executor per task. Requirement-level map (from 04-RESEARCH.md):

| Requirement | Behavior | Test Type | Automated Command | File Exists | Status |
|-------------|----------|-----------|-------------------|-------------|--------|
| TLS-04 | parseChecklist, rollup (canon only, waived, stray/malformed IDs), CLI output and exit codes | unit + integration | `node --test scripts/test/readiness.test.mjs` | ❌ W0 | ⬜ pending |
| WLD-05 | `_studio/checklists/core-world.md` well-formed (CW prefix, sequential, [G1], stage H2s); `covers`/`gate_waived` registered | unit | `node --test scripts/test/readiness.test.mjs scripts/test/schemas.test.mjs` | ❌ W0 / ✅ update | ⬜ pending |
| WLD-04 | `location`, `item`, `glossary`, `checklist` types load, have examples, lint accepts them | unit | `node --test scripts/test/schemas.test.mjs scripts/test/frontmatter.test.mjs` | ✅ update (17 -> 21) | ⬜ pending |
| WLD-03 | calendar toSort/fromSort, intercalary, negative years, >1000-day error, round-trip; `canon-query date` | unit + CLI | `node --test scripts/test/calendar.test.mjs` | ❌ W0 | ⬜ pending |
| WLD-09 | banned-name parse, normalization, whole-token match, merge, `check-names` CLI; studio list well-formed | unit + CLI | `node --test scripts/test/names.test.mjs` | ❌ W0 | ⬜ pending |
| WLD-01/02 | `Covers:` line parsed; worldbuild SKILL built, references stage files and readiness | unit + structural | `node --test scripts/test/canon.test.mjs` / `node scripts/check-foundation.mjs --only world` | ✅ / ❌ W0 | ⬜ pending |
| WLD-07 | playability reviewer agent exists with read-only tools | structural | `node scripts/check-foundation.mjs --only world` | ❌ W0 | ⬜ pending |
| WLD-06/08 | playtest and devil's-advocate procedure files referenced from pfs-core; pfs-core < 200 lines | structural | `node scripts/check-foundation.mjs --only rules,world` | partial | ⬜ pending |
| all | harness purity (no real series slug in harness files) | structural | `node scripts/check-foundation.mjs --only canon` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `scripts/test/readiness.test.mjs` — TLS-04, WLD-05
- [ ] `scripts/test/calendar.test.mjs` — WLD-03
- [ ] `scripts/test/names.test.mjs` — WLD-09
- [ ] `scripts/test/schemas.test.mjs` — update the 17-type assertions; add covers/gate_waived/new-type checks
- [ ] `scripts/check-foundation.mjs` — new `world` group; permissions check updated for readiness.mjs

No framework install is needed.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Stage-by-stage worldbuild with checkpoints and ordering warnings | WLD-01, WLD-02 | LLM dialogue behavior | On a throwaway `uat-*` series, run `/pfs:worldbuild`, jump a stage, confirm warning + checkpoint recap |
| Playtest OC roll-up stays in a session note | WLD-06 | LLM dialogue behavior | Ask "roll up an OC"; confirm session note only, no canon writes |
| Playability reviewer report | WLD-07 | Subagent behavior | Run reviewer; confirm paths count, non-MC apex, protagonist-only signals reported as proposals |
| Devil's advocate cites canon and tropes | WLD-08 | LLM dialogue behavior | Ask "poke holes in X"; confirm citations and pushback shape |
| Generated names respect naming notes and banned list | WLD-09 | LLM generation | Request names for a culture; confirm `check-names` run and no banned hits |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-12 (plan-check pass 2)

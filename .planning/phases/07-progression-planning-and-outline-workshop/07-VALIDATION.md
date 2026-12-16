---
phase: 7
slug: progression-planning-and-outline-workshop
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-12-13
---

# Phase 7 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `07-RESEARCH.md` § Validation Architecture.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test` (Node 24.6.0) |
| **Config file** | none; `package.json` scripts |
| **Quick run command** | `node --test scripts/test/pacing.test.mjs scripts/test/readiness.test.mjs` |
| **Full suite command** | `npm test && npm run check` |
| **Estimated runtime** | not measured |

Baseline before the phase: 480 tests pass, `check-foundation` 234 passed, 0 failed.

---

## Sampling Rate

- **After every task commit:** Run the quick run command
- **After every plan wave:** Run the full suite command
- **Before `/gsd:verify-work`:** Full suite must be green, then live acceptance
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Requirement | Behavior | Test Type | Automated Command | File Exists | Status |
|---------|-------------|----------|-----------|-------------------|-------------|--------|
| 07-01-T1, T2 | PLN-02 | Outline schema with `covers` lints clean; `plans` in skeleton | unit | `node --test scripts/test/schemas.test.mjs scripts/test/skeleton.test.mjs` | extend | ✅ green |
| 07-02-T2 | PLN-01 | Grid block parses; ceiling, reset and over-grid flags | unit | `node --test scripts/test/pacing.test.mjs` | ❌ W0 | ✅ green |
| 07-02-T1, T2 | PLN-03 | Planned snapshot revision, moved, retired chain, duplicate point, sort order | unit | `node --test scripts/test/pacing.test.mjs scripts/test/cast.test.mjs` | partial | ✅ green |
| 07-02-T2 | PLN-04 | All-power and empty conflict lists flag; mixed does not | unit | `node --test scripts/test/pacing.test.mjs` | ❌ W0 | ✅ green |
| 07-02-T3 | TLS-03 | Facts and flags on inline fixtures; exit codes; writes nothing | unit, CLI | `node --test scripts/test/pacing.test.mjs` | ❌ W0 | ✅ green |
| 07-02-T2, T3 | PLN-03 | `--draft` milestones flag over-grid, skip, stall and duplicate points before any write; moved and dropped handled | unit, CLI | `node --test scripts/test/pacing.test.mjs` | ❌ W0 | ✅ green |
| 07-01-T1 | PLN-03 | `pfs-milestones` block documented in the outline schema | unit | `node --test scripts/test/schemas.test.mjs` | extend | ✅ green |
| 07-05-T1, 07-04-T1 | PLN-01 | Book outlines and the auditor check tiers against `exit_tier` and the ceiling (D-07) | structural | `node scripts/check-foundation.mjs --only outline` (after 07-06-T2) | ❌ W0 | ✅ green |
| 07-04-T2, 07-05-T1 | PLN-03 | Re-outline marking, dropped-arc retirement, snapshot write order, audit cutoff fallback | structural | `node scripts/check-foundation.mjs --only canon,cast,hero,plugin` | yes | ✅ green |
| 07-03-T1 | PLN-06 | `core-outline.md` has OL-01..OL-07; G6 in the default report | unit, CLI | `node --test scripts/test/readiness.test.mjs` | extend | ✅ green |
| 07-04-T1, 07-06-T2 | PLN-05 | Auditor tools are a subset of Read, Grep, Glob | structural | `node scripts/check-foundation.mjs --only outline` | ❌ W0 | ✅ green |
| 07-05-T2, 07-06-T2 | PLN-02 | Skill links procedures and `gates.md` | structural | `node scripts/check-foundation.mjs --only outline` | ❌ W0 | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `scripts/test/pacing.test.mjs` (temp-vault helper as in `readiness.test.mjs`, inline fixtures)
- [x] `outline` group in `scripts/check-foundation.mjs`
- [x] Update existing checks that will break: default gate list in `readiness.test.mjs`, `G1-G5` strings in `check-foundation.mjs`, folder and dashboard-view counts in `skeleton.test.mjs`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Auditor finds a planted contradiction | PLN-05 | Model behavior | In a throwaway series, plant an over-ceiling beat and check the audit report |
| Outline workshop end to end | PLN-02, PLN-03, PLN-04, PLN-06 | Dialogue flow | Throwaway series with ladder, MC and one heroine: series arc and curve, Book 1 with an all-power conflict list, promote, run `pacing.mjs`, re-outline moving one milestone, check G6 in `/pfs:status` |

Results (author, live UAT): auditor planted contradiction - passed; outline workshop end to end - passed.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved by the author after live UAT on series `uat-outline` (both manual-only rows: passed).

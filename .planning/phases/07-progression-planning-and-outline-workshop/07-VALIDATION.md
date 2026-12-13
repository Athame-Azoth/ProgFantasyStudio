---
phase: 7
slug: progression-planning-and-outline-workshop
status: draft
nyquist_compliant: false
wave_0_complete: false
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

Task IDs are set by the plans; this map is per requirement until then.

| Requirement | Behavior | Test Type | Automated Command | File Exists | Status |
|-------------|----------|-----------|-------------------|-------------|--------|
| PLN-01 | Grid block parses; ceiling, reset and over-grid flags | unit | `node --test scripts/test/pacing.test.mjs` | ❌ W0 | ⬜ pending |
| PLN-02 | Skill links procedures and `gates.md`; outline with `covers` lints clean; `plans` in skeleton | structural, unit | `node scripts/check-foundation.mjs --only outline && npm test` | ❌ W0 | ⬜ pending |
| PLN-03 | Planned snapshot revision, moved, retired chain, duplicate point, sort order | unit | `node --test scripts/test/pacing.test.mjs scripts/test/cast.test.mjs` | partial | ⬜ pending |
| PLN-04 | All-power and empty conflict lists flag; mixed does not | unit | `node --test scripts/test/pacing.test.mjs` | ❌ W0 | ⬜ pending |
| PLN-05 | Auditor tools are a subset of Read, Grep, Glob | structural | `node scripts/check-foundation.mjs --only outline` | ❌ W0 | ⬜ pending |
| PLN-06 | `core-outline.md` has its `[G6]` items; G6 in the default report | unit, CLI | `node --test scripts/test/readiness.test.mjs` | extend | ⬜ pending |
| TLS-03 | Facts and flags on inline fixtures; exit codes; writes nothing | unit, CLI | `node --test scripts/test/pacing.test.mjs` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `scripts/test/pacing.test.mjs` (temp-vault helper as in `readiness.test.mjs`, inline fixtures)
- [ ] `outline` group in `scripts/check-foundation.mjs`
- [ ] Update existing checks that will break: default gate list in `readiness.test.mjs`, `G1-G5` strings in `check-foundation.mjs`, folder and dashboard-view counts in `skeleton.test.mjs`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Auditor finds a planted contradiction | PLN-05 | Model behavior | In a throwaway series, plant an over-ceiling beat and check the audit report |
| Outline workshop end to end | PLN-02, PLN-03, PLN-04, PLN-06 | Dialogue flow | Throwaway series with ladder, MC and one heroine: series arc and curve, Book 1 with an all-power conflict list, promote, run `pacing.mjs`, re-outline moving one milestone, check G6 in `/pfs:status` |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending

---
phase: 3
slug: genre-facets-and-tone-profiles
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-12-12
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test` (built-in, Node 24.6.0) |
| **Config file** | none; `package.json` `"test": "node --test \"scripts/test/*.test.mjs\""` |
| **Quick run command** | `node --test scripts/test/facets.test.mjs` |
| **Full suite command** | `npm test && node scripts/check-foundation.mjs` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `node --test scripts/test/facets.test.mjs` plus the touched test file
- **After every plan wave:** Run `npm test && node scripts/check-foundation.mjs`
- **Before `/gsd:verify-work`:** Full suite must be green, and `node scripts/sync-types.mjs --check` must be clean
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

Task IDs are assigned by the planner; the rows below map requirements to their checks.

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| TBD | 03-01 | 1 | Registry | unit | `node --test scripts/test/schemas.test.mjs` | ✅ update counts | ⬜ pending |
| TBD | 03-02 | 1 | GEN-08 | unit + integration | `node --test scripts/test/facets.test.mjs scripts/test/canon.test.mjs` | ❌ W0 | ⬜ pending |
| TBD | 03-02 | 1 | D-16 | integration | `node --test scripts/test/session-start.test.mjs` | ✅ extend | ⬜ pending |
| TBD | 03-03..06 | 2 | GEN-01..07, GEN-12..15 | content-structure | `node --test scripts/test/facets.test.mjs` | ❌ W0 | ⬜ pending |
| TBD | 03-07 | 2 | GEN-09, GEN-10 | content-structure | `node --test scripts/test/facets.test.mjs` | ❌ W0 | ⬜ pending |
| TBD | 03-08 | 3 | GEN-08 | static | `node --test scripts/test/skeleton.test.mjs` | ✅ extend | ⬜ pending |
| TBD | 03-08 | 3 | GEN-11 | static | `node scripts/check-foundation.mjs --only rules` | ✅ extend | ⬜ pending |
| TBD | 03-08 | 3 | Purity | content-structure | `node --test scripts/test/facets.test.mjs` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `scripts/test/facets.test.mjs`: lib unit tests with inline-string tmpdir fixtures (`fs.mkdtempSync(os.tmpdir())`, as in `canon.test.mjs` `demoVault()`), plus real-content tests that iterate whichever facet folders exist. The exact-17-IDs and both-tones-exist assertions are added in Wave 3.
- [ ] `scripts/test/schemas.test.mjs`: type counts and the type list updated for `facet`, `facet-part`, `tone`.
- [ ] Extend `session-start.test.mjs`, `canon.test.mjs`, `skeleton.test.mjs`.
- No framework install needed.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Author browses `_studio/` and finds the core module, facets and checklists | SC1 | Obsidian browsing | Open `_studio/STUDIO.md` in Obsidian and follow the links to each facet's MODULE and checklist |
| `/pfs:new-series` composition flow | SC2, GEN-08 | Dialogic | Dry run with a conflicting facet set and a mixed-progression set: a warning appears, the override is recorded, the primary axis is asked for, and the D-#### is written before the STATE values |
| Side-by-side tone test | SC3, SC4, GEN-09..11 | Author judgment | Run the same fixed brainstorm prompts under Chuunibyou and Cinematic and score them with the research rubric |
| Touchstone accuracy (LOW-confidence refs, e.g. 1% Lifesteal) | GEN-05 | Author's reading | Author reviews the flagged touchstones during UAT |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending

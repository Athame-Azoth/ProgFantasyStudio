---
phase: 3
slug: genre-facets-and-tone-profiles
status: draft
nyquist_compliant: true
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

**Parallel Wave 2 safety:** the real-content structural tests in `facets.test.mjs` check only facet folders that contain `MODULE.md` (`completeFacetDirs`), and every Wave 2 content task writes `MODULE.md` last in its folder and touches no file owned by another plan. A sibling plan's half-written folder therefore never fails another plan's verify run. Completeness (all 17 facets, both tones, symmetric conflicts) is checked only in Wave 3 (03-12), as superset checks so an author can add a tone or facet without a test edit (D-11).

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 03-01-01 | 03-01 | 1 | GEN-08, GEN-09, GEN-10 (registry, facet/tone schemas) | unit | `node --test scripts/test/schemas.test.mjs scripts/test/frontmatter.test.mjs` | ✅ update counts | ⬜ pending |
| 03-01-02 | 03-01 | 1 | GEN-12, GEN-13, GEN-14, GEN-15 (requirements, filenames, STATE doc) | unit + static | `node --test scripts/test/schemas.test.mjs scripts/test/frontmatter.test.mjs && node scripts/check-foundation.mjs --only canon` | ✅ | ⬜ pending |
| 03-01-03 | 03-01 | 1 | Registry (Obsidian types; checkpoint:human-action) | static | `node scripts/sync-types.mjs --check` | ✅ | ⬜ pending |
| 03-02-01 | 03-02 | 1 | GEN-08 (composition lib), structure tests | unit + content-structure | `node --test scripts/test/facets.test.mjs` | ❌ W0 (created here) | ⬜ pending |
| 03-02-02 | 03-02 | 1 | GEN-08 (`canon-query composition`) | integration | `node --test scripts/test/canon.test.mjs scripts/test/facets.test.mjs` | ✅ extend | ⬜ pending |
| 03-02-03 | 03-02 | 1 | GEN-11, D-16 (Composition nudge) | integration | `node --test scripts/test/session-start.test.mjs scripts/test/hook.test.mjs scripts/test/canon.test.mjs` | ✅ extend | ⬜ pending |
| 03-03-01 | 03-03 | 2 | GEN-01 (`_core-progression`) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-03-02 | 03-03 | 2 | GEN-02 (cultivation-realms) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-04-01 | 03-04 | 2 | GEN-05 (custom-cultivation) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-04-02 | 03-04 | 2 | GEN-03 (levels-classes) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-05-01 | 03-05 | 2 | GEN-12 (dungeon-core) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-05-02 | 03-05 | 2 | GEN-13 (tower-climb) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-05-03 | 03-05 | 2 | GEN-14 (crafting) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-06-01 | 03-06 | 2 | GEN-04 (interface.system-ui) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-06-02 | 03-06 | 2 | GEN-04 (interface.none) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-06-03 | 03-06 | 2 | GEN-15 (relationship.none) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-07-01 | 03-07 | 2 | GEN-06 (relationship.harem) | content-structure + grep | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-07-02 | 03-07 | 2 | GEN-07 (relationship.gacha-roster) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-08-01 | 03-08 | 2 | GEN-07 (skin.xianxia) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-08-02 | 03-08 | 2 | GEN-07 (skin.western-fantasy) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-08-03 | 03-08 | 2 | GEN-07 (skin.sci-fi) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-09-01 | 03-09 | 2 | GEN-07 (skin.modern) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-09-02 | 03-09 | 2 | GEN-07 (skin.eldritch) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-10-01 | 03-10 | 2 | GEN-09, GEN-11 (Chuunibyou tone) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-10-02 | 03-10 | 2 | GEN-10, GEN-11 (Cinematic tone) | content-structure | `node --test scripts/test/facets.test.mjs` | W0 (03-02-01) | ⬜ pending |
| 03-11-01 | 03-11 | 2 | GEN-08 (promote composition procedure) | static | `node scripts/check-foundation.mjs --only canon,plugin` | ✅ extend | ⬜ pending |
| 03-11-02 | 03-11 | 2 | GEN-08 (new-series composition step) | static | `node --test scripts/test/skeleton.test.mjs && node scripts/check-foundation.mjs --only canon,plugin` | ✅ extend | ⬜ pending |
| 03-12-01 | 03-12 | 3 | GEN-11, D-16 (tone/facet-aware rules, status) | static | `node scripts/check-foundation.mjs --only rules,canon,plugin` | ✅ extend | ⬜ pending |
| 03-12-02 | 03-12 | 3 | GEN-01..08, GEN-12..15, D-11 (STUDIO index, superset completeness) | content-structure + integration | `node --test scripts/test/facets.test.mjs && npm test && node scripts/check-foundation.mjs` | W0 (03-02-01), extend | ⬜ pending |
| 03-13-01 | 03-13 | 4 | GEN-08, SC1, SC2 (checkpoint:human-verify) | full suite + manual | `npm test && node scripts/check-foundation.mjs && node scripts/sync-types.mjs --check` | ✅ | ⬜ pending |
| 03-13-02 | 03-13 | 4 | GEN-09, GEN-10, GEN-11 (side-by-side tone test; checkpoint:human-verify) | content-structure + manual | `node --test scripts/test/facets.test.mjs` | ✅ | ⬜ pending |
| 03-13-03 | 03-13 | 4 | GEN-09, GEN-10, GEN-11 (apply author revisions) | full suite | `npm test && node scripts/check-foundation.mjs` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Requirement coverage: GEN-01..GEN-15 each map to at least one task above. Every task has an `<automated>` command; no three consecutive tasks lack automated verification.

---

## Wave 0 Requirements

- [ ] `scripts/test/facets.test.mjs` (03-02-01): lib unit tests with inline-string tmpdir fixtures (`fs.mkdtempSync(os.tmpdir())`, as in `canon.test.mjs` `demoVault()`), plus real-content tests that iterate only facet folders containing `MODULE.md` (`completeFacetDirs`) and every tone file. The "all 17 v1 IDs present" and "both tones present" superset assertions are added in Wave 3 (03-12-02).
- [ ] `scripts/test/schemas.test.mjs` (03-01-01): type counts and the type list updated for `facet`, `facet-part`, `tone`.
- [ ] Extend `session-start.test.mjs`, `canon.test.mjs` (03-02), `skeleton.test.mjs` (03-11).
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

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending execution (wave 0 not yet complete)

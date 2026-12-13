---
phase: 5
slug: characters-snapshot-archive-and-interviews
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-12-12
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test` + `node:assert/strict` (Node 24.6.0) |
| **Config file** | none; `package.json` `"test": "node --test \"scripts/test/*.test.mjs\""` |
| **Quick run command** | `node --test scripts/test/<touched>.test.mjs` plus `node scripts/check-foundation.mjs --only <group>` |
| **Full suite command** | `npm test && node scripts/check-foundation.mjs && node scripts/sync-types.mjs --check` |
| **Estimated runtime** | ~5 seconds (baseline 315 tests in about 2.4s; check-foundation 181 PASS) |

---

## Sampling Rate

- **After every task commit:** Run the quick run command for the touched test file and foundation group
- **After every plan wave:** Run `npm test && node scripts/check-foundation.mjs`
- **Before `/gsd:verify-work`:** Full suite must be green, then manual UAT on a throwaway `uat-*` series
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

Task IDs are filled in by the planner; the requirement-to-test mapping is fixed here.

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| TBD | TBD | TBD | CHR-01 | unit | `node --test scripts/test/schemas.test.mjs scripts/test/frontmatter.test.mjs` | ✅ update | ⬜ pending |
| TBD | TBD | TBD | CHR-02 | unit + CLI | `node --test scripts/test/cast.test.mjs` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | CHR-03 | unit + hook | `node --test scripts/test/cast.test.mjs scripts/test/hook.test.mjs` | ❌ W0 / ✅ update | ⬜ pending |
| TBD | TBD | TBD | CHR-04 | unit | `node --test scripts/test/cast.test.mjs` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | CHR-05 | unit | `node --test scripts/test/cast.test.mjs` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | CHR-06 | unit | `node --test scripts/test/skeleton.test.mjs` | ✅ update | ⬜ pending |
| TBD | TBD | TBD | CHR-07 | unit + structural | `node --test scripts/test/skeleton.test.mjs` / `node scripts/check-foundation.mjs --only obsidian` | ✅ update | ⬜ pending |
| TBD | TBD | TBD | CHR-08 | structural | `node scripts/check-foundation.mjs --only cast` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | CHR-09 | unit | `node --test scripts/test/templates.test.mjs` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | CHR-10 | unit + CLI | `node --test scripts/test/readiness.test.mjs scripts/test/facets.test.mjs` | ✅ update | ⬜ pending |
| TBD | TBD | TBD | all | structural | `node scripts/check-foundation.mjs --only rules,canon,cast` | partial | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `scripts/test/cast.test.mjs`: CHR-02..05 (lib `scripts/lib/cast.mjs` + `canon-query` subcommands)
- [ ] `scripts/test/templates.test.mjs`: CHR-09
- [ ] `scripts/test/skeleton.test.mjs`: update folder/file count assertions; dashboard YAML parse; mock-dv run of the as-of block
- [ ] `scripts/test/schemas.test.mjs`: type count if `query` is added; new fields
- [ ] `scripts/test/readiness.test.mjs` / `facets.test.mjs`: G4 default, CA prefix, studio/facet prefix disjointness
- [ ] `scripts/test/hook.test.mjs`: snapshot write-once guard (if adopted)
- [ ] `scripts/check-foundation.mjs`: new `cast` group; skeleton block count; dataview `data.json` check; settings hooks check if guard added

*No framework install needed.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Dashboard renders all views, grouped by tier | CHR-06 | Obsidian UI | Open `series/uat-*/dashboard.base` after promoting 2-3 characters |
| As-of note answers "tier X as of Year N" | CHR-07 | Obsidian runtime | Edit `query_year` / `query_realm_tier` in Properties; compare with `canon-query as-of` |
| Template creates `cast/<Name>/<Name>.md`, lint-clean on Read | CHR-09 | Templater runtime | Create a note from the template in `series/uat-*/cast` |
| Interview stays in-snapshot, OOC works, proposals logged | CHR-08 | LLM behavior | Ask about an event after the snapshot `t_sort`; use `((...))`; say "end interview" |
| Snapshot diff dialogue, single confirmation, head moves only for baseline/actual | CHR-02/04 | LLM behavior | `/pfs:snapshot <Name>` once for planned and once for actual |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending

---
phase: 6
slug: protagonist-derivation-and-heroine-workflow
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-12-13
---

# Phase 6 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Source: 06-RESEARCH.md, "Validation Architecture".

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test` (Node 24.6.0) plus `scripts/check-foundation.mjs` structural checks |
| **Config file** | none |
| **Quick run command** | `node --test scripts/test/roster.test.mjs scripts/test/readiness.test.mjs` |
| **Full suite command** | `node --test "scripts/test/*.test.mjs" && node scripts/check-foundation.mjs` |
| **Estimated runtime** | not measured |

`node --test scripts/test/` (folder path) fails on Node 24.6.0; use the glob form.

---

## Sampling Rate

- **After every task commit:** Run the quick run command plus the test file touched
- **After every plan wave:** Run the full suite command
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Requirement Verification Map

Task IDs are assigned by the plans; each task inherits the row for its requirement.

| Requirement | Behavior | Test Type | Automated Command | File Exists | Status |
|-------------|----------|-----------|-------------------|-------------|--------|
| HER-01 | Protagonist skill warns on incomplete gates, inventories fault lines and exploits, does not refuse | structural | `node scripts/check-foundation.mjs --only hero` | ❌ built in 06-08 (Wave 4) | ⬜ pending |
| HER-01 | Premise type registers and lints | unit | `node --test scripts/test/schemas.test.mjs scripts/test/frontmatter.test.mjs` | ✅ | ⬜ pending |
| HER-02 | Router routes capture and audition; interview no longer refuses parked heroines | structural | `node scripts/check-foundation.mjs --only hero,rules,cast` | ❌ built in 06-08 (Wave 4) | ⬜ pending |
| HER-03 | Heroine fields and bond patterns lint; a wrong kind is reported | unit | `node --test scripts/test/schemas.test.mjs scripts/test/frontmatter.test.mjs` | ✅ | ⬜ pending |
| HER-04 | Gap lines for missing want, wound, goal, faction, path | unit + CLI | `node --test scripts/test/roster.test.mjs` | ❌ built in 06-04 (Wave 1) | ⬜ pending |
| HER-05 | Roadmap ordering, placement fields, Bases view and folders | unit + CLI | `node --test scripts/test/roster.test.mjs scripts/test/skeleton.test.mjs` | ❌ built in 06-04 (Wave 1) | ⬜ pending |
| HER-06 | Overlap, waiver suppression, superseded waiver, non-harem skip | unit + CLI | `node --test scripts/test/roster.test.mjs` | ❌ built in 06-04 (Wave 1) | ⬜ pending |
| HER-07 | `heat` and `heroine_pacing` enums; skeleton STATE lints; old STATE stays valid | unit | `node --test scripts/test/skeleton.test.mjs scripts/test/frontmatter.test.mjs` | ✅ | ⬜ pending |
| HER-08 | PC-01..07 are G5; harem tags moved, HM-07 stays G2; default report includes G5 | unit + CLI | `node --test scripts/test/readiness.test.mjs scripts/test/facets.test.mjs` | ✅ | ⬜ pending |
| HER-08 | Three-choice procedure exists and is linked from the outline stub | structural | `node scripts/check-foundation.mjs --only hero` | ❌ built in 06-08 (Wave 4) | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

No separate Wave 0 plan. The test assets below are created inside the plans:

- [ ] `scripts/test/roster.test.mjs` — test-first in 06-04 (Wave 1), inline fixtures, `tmpVault` style from `readiness.test.mjs` (HER-04, 05, 06)
- [ ] `hero` group in `scripts/check-foundation.mjs`, plus the header group list — built in 06-08 (Wave 4), after the files it checks exist (HER-01, 02, 08); earlier plans use their own automated checks

No framework install needed.

---

## Manual-Only Verifications

Use a throwaway series and remove it afterward.

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Bundles differ on real axes and cite canon; an existing idea is marked where unbacked | HER-01 | Dialogic judgment | Run `/pfs:protagonist` with a parked MC idea |
| Audition stays in character and logs inventions as proposals | HER-02 | Dialogic judgment | Audition a parked heroine concept |
| One confirmation writes heroine note, head sheet and baseline | HER-03 | Multi-file dialogic flow | Accept the proposals, run `/pfs:promote` |
| Voice, arc and post-bond agency flags come with 1-2 fixes | HER-06 | Claude judgment (D-16) | Promote two similar heroines |
| Placement suggestions follow the pacing preset and heat | HER-07 | Dialogic judgment | Set heat and pacing, then place bonds |
| The three choices are offered when G5 is incomplete | HER-08 | Dialogic flow | Ask for bond beats with G5 below 100% |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Every test asset listed above exists (06-04, 06-08)
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending

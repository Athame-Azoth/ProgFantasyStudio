---
phase: 8
slug: vault-integrity-tooling
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-12-15
---

# Phase 8 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `08-RESEARCH.md` & `ROADMAP.md` § Phase 8.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test` (Node 24.6.0) |
| **Config file** | none; `package.json` scripts |
| **Quick run command** | `node --test scripts/test/validate.test.mjs scripts/test/snapshot-diff.test.mjs` |
| **Full suite command** | `npm test && npm run check && node scripts/sync-types.mjs --check` |
| **Estimated runtime** | < 15 seconds |

Baseline before Phase 8: `npm test` passes (`node --test "scripts/test/*.test.mjs"`), `npm run check` 256 passed / 0 failed, `node scripts/sync-types.mjs --check` reports `types.json in sync`.

---

## Sampling Rate

- **After every task commit:** Run the quick run command
- **After every plan wave:** Run the full suite command
- **Before `/gsd:verify-work`:** Full suite and `node scripts/validate.mjs` on a clean sample series must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Requirement | Behavior | Test Type | Automated Command | File Exists | Status |
|---------|-------------|----------|-----------|-------------------|-------------|--------|
| 08-01-T1 | TLS-01 | Schema/type validation, duplicate filename detection with documented exemptions, link & orphan checks without code-block false positives | unit | `node --test scripts/test/validate.test.mjs` | ✅ | ✅ green |
| 08-01-T2 | TLS-01 | Stale `as_of` check, git-backed baseline/actual snapshot immutability check, harness purity check, template-vs-schema check | unit | `node --test scripts/test/validate.test.mjs` | ✅ | ✅ green |
| 08-02-T1 | TLS-02 | `diffSnapshots` detects tier, progression, `stat_*`, table, ability, equipment, relationship, and knowledge changes | unit | `node --test scripts/test/snapshot-diff.test.mjs` | ✅ | ✅ green |
| 08-02-T2 | TLS-02 | `snapshot-diff.mjs` CLI resolves paths/basenames, formats text & `--json`, exits 2 on bad args | unit, CLI | `node --test scripts/test/snapshot-diff.test.mjs` | ✅ | ✅ green |
| 08-03-T1 | TLS-01 | `validate.mjs` CLI supports `--series`, `--only`, `--skip-git`, `--strict`, `--json`, `--root`; exits 0/1/2 properly | unit, CLI | `node --test scripts/test/validate.test.mjs` | ✅ | ✅ green |
| 08-03-T2 | TLS-01, TLS-02 | `package.json`, `pfs-core.md` (<200 lines), `status/SKILL.md`, and `check-foundation.mjs --only integrity` wired cleanly | structural | `node scripts/check-foundation.mjs` | extend | ✅ green |
| 08-04-T1 | TLS-01, TLS-02 | End-to-end clean-vault fixture validation (zero false positives) and multi-snapshot diff verification | integration | `node --test scripts/test/validate.test.mjs scripts/test/snapshot-diff.test.mjs` | extend | ✅ green |
| 08-04-fix1 | TLS-02 | Placeholder-only sections (`None recorded.`, `(none ...)`) diff as empty | unit | `node --test scripts/test/snapshot-diff.test.mjs` | ✅ | ✅ green |
| 08-05-T1 | TLS-01 | Committed renames and deletions of baseline/actual snapshots are flagged; planned, restored and removed-series cases stay clean | unit | `node --test scripts/test/validate.test.mjs` | ✅ | ✅ green |
| 08-05-T2 | TLS-01 | Decision-note links and `series/<slug>` without a slash are flagged for real series | unit | `node --test scripts/test/validate.test.mjs` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `scripts/test/validate.test.mjs` (temp-vault and temp-git-repo helpers, inline fixtures)
- [x] `scripts/test/snapshot-diff.test.mjs` (inline snapshot fixtures + CLI `spawnSync` tests)
- [x] `integrity` group in `scripts/check-foundation.mjs`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Clean-vault pass on live sample series & visual review of diff output | TLS-01, TLS-02 | Author acceptance of output readability and live vault state | Run `node scripts/validate.mjs` on clean vault and `node scripts/snapshot-diff.mjs` on two snapshots of a series character; confirm zero false positives and clear diff formatting |

---

## Accepted Limits

- Purity does not flag a bare series slug in prose. Default chosen by the orchestrator during gap planning to avoid false positives (ROADMAP criterion 4); the author may override. Accepted by the author on 2026-12-16.
- Immutability treats a series as removed only when a commit that deletes files leaves nothing under its folder, and then ignores its history up to that commit. Deleting STATE.md alone does not reset anything.
- A series folder rename, and whole-series removal followed by recreation, are not checked for edits.
- A change made only inside a merge commit's conflict resolution is not seen in history.
- Renaming a character folder or snapshot file is reported; restoring the file at its old path with identical content clears it.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved by the author 2026-12-16 ("Approved, fix 1, keep 2"). The approval came before fix 1 (placeholder sections in the snapshot diff); the author has not re-reviewed the fixed output.

**Author decision:** the validator keeps reporting unresolved links in decision notes. No change.

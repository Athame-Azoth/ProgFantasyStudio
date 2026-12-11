---
phase: 1
slug: vault-foundation-and-conventions
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-12-11
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test` (built into Node 24.6.0) |
| **Config file** | none — Wave 0 adds `package.json` script `"test": "node --test \"scripts/test/*.test.mjs\""` |
| **Quick run command** | `node --test "scripts/test/*.test.mjs"` |
| **Full suite command** | `node --test "scripts/test/*.test.mjs" && node scripts/check-foundation.mjs` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `node --test "scripts/test/*.test.mjs"`
- **After every plan wave:** Run full suite + `claude plugin validate .claude/skills/pfs`
- **Before `/gsd:verify-work`:** Full suite must be green; manual Templater probe passes; author does one brainstorm turn under the Dev Editor style
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Req ID | Behavior | Test Type | Automated Command | File Exists | Status |
|--------|----------|-----------|-------------------|-------------|--------|
| FND-01 | Layout folders + index notes exist; README documents three layers | smoke | `node scripts/check-foundation.mjs` | ❌ W0 | ⬜ pending |
| FND-02 | `.gitignore` excludes workspace; curated `.obsidian/` files tracked; Templater `data.json` hardened; core `templates` off | smoke | `git check-ignore -q .obsidian/workspace.json && node scripts/check-foundation.mjs` | ❌ W0 | ⬜ pending |
| FND-03 | `pfs-core.md` exists, no `paths:`, < 200 lines, router rows for all commands | smoke | `node scripts/check-foundation.mjs` | ❌ W0 | ⬜ pending |
| FND-04 | Every listed type has a schema doc with parseable `pfs-schema` block (type/status/schema_version) | unit | `node --test scripts/test/schemas.test.mjs` | ❌ W0 | ⬜ pending |
| FND-05 | `realm_tier`, `t_sort`, `story_sort` registered as number; lint rejects string tiers | unit | `node --test scripts/test/frontmatter.test.mjs` | ❌ W0 | ⬜ pending |
| FND-06 | Hook emits `additionalContext` for bad note, nothing for good/out-of-scope | integration | `node --test scripts/test/hook.test.mjs` | ❌ W0 | ⬜ pending |
| FND-07 | `.gitattributes` eol=lf; all text files `w/lf`; lint flags CRLF + unsafe filenames | smoke + unit | `git ls-files --eol \| grep -v "w/lf" \| grep -v "w/-text"` (expect empty) + frontmatter tests | ❌ W0 | ⬜ pending |
| FND-08 | Output style `name` matches settings `outputStyle` | smoke | `node scripts/check-foundation.mjs` | ❌ W0 | ⬜ pending |
| FND-09 | `pfs` plugin validates and loads; exactly 8 commands present; `/pfs:status` exists; `claude plugin list` shows `pfs@skills-dir` | smoke | `claude plugin validate .claude/skills/pfs` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `package.json` (`"type": "module"`, `"engines": {"node": ">=22"}`, `"scripts": {"test": "node --test \"scripts/test/*.test.mjs\""}`) + `npm install yaml@2.9.1`
- [ ] `scripts/test/frontmatter.test.mjs` — inline-string fixtures (never `.md` files in the vault)
- [ ] `scripts/test/schemas.test.mjs` — loads `_studio/schemas/*.md`, asserts registry consistency
- [ ] `scripts/test/hook.test.mjs` — spawns lint script with stdin JSON against a temp dir outside the vault
- [ ] `scripts/check-foundation.mjs` — structural assertions for FND-01/02/03/07/08

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Templater does not alter Claude-written files with Obsidian open | FND-02 | Needs the GUI app running | Probe-file test (RESEARCH Pitfall 6): write a probe note, hash before/after 5 s with Obsidian open |
| Plain-language routing | FND-03 | Model output judgement | From repo root: `claude -p "interview this character"` → output mentions `/pfs:interview` |
| Dev Editor behavior (1–3 questions, names risks, no unexplained praise) | FND-08 | Behavioral, subjective | Author runs one brainstorm turn under the style and judges |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending

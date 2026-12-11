---
phase: 01-vault-foundation-and-conventions
plan: 03
subsystem: harness-rules
tags: [rules, router, output-style, settings]
requires: [01-01]
provides:
  - Always-loaded pfs-core.md (principles, scope, editor stance, 8-command router, write rules, lint policy)
  - Path-scoped pfs-content.md (series/**, _author/**, _studio/**)
  - Path-scoped pfs-harness-dev.md (.planning/**, scripts/**, .claude/**) with load-check codeword
  - Dev Editor output style as project default
  - .claude/settings.json (outputStyle, enabledPlugins pfs@skills-dir; no hooks yet)
affects: [01-04, 01-05, 01-07]
tech-stack:
  added: []
  patterns: [always-loaded rule without frontmatter, paths-scoped rules split writing vs harness, output style name matched case-sensitively in settings]
key-files:
  created:
    - .claude/rules/pfs-core.md
    - .claude/rules/pfs-content.md
    - .claude/rules/pfs-harness-dev.md
    - .claude/output-styles/dev-editor.md
    - .claude/settings.json
  modified: []
decisions:
  - Exactly 8 /pfs: commands in the router; brainstorm, parking lot, devil's advocate and playtest are procedures, not commands
  - Templater syntax rule is worded as "the < and % pair" so the rule file itself never contains the literal sequence
metrics:
  duration: 6min
  completed: 2026-12-11
---

# Phase 1 Plan 03: PFS Router, Rules and Dev Editor Style Summary

This plan adds an always-loaded `pfs-core.md`. It holds the nine principles and a scope note that confines GSD enforcement to harness folders. It also holds the editor stance and a router that maps plain-language requests to exactly 8 `/pfs:` commands or named procedures, plus the vault write and lint rules. Two path-scoped rules split writing behavior from harness behavior. The Dev Editor output style is on by default through `.claude/settings.json`.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | pfs-core.md (always loaded) | 6efb223 | .claude/rules/pfs-core.md |
| 2 | Path-scoped content and harness-dev rules | dc3e69a | .claude/rules/pfs-content.md, .claude/rules/pfs-harness-dev.md |
| 3 | Dev Editor style and settings.json | fb38438 | .claude/output-styles/dev-editor.md, .claude/settings.json |

## Verification

- `node scripts/check-foundation.mjs --only rules,style`: 30 passed, 0 failed, exit 0
- pfs-core.md is 94 lines with no frontmatter. The first line is `# ProgFantasyStudio core rules`.
- All 8 commands plus `/pfs:worldbuild system` are present, and there are 0 retired command names. "design the power system" and "heroine idea" appear once each, "parking lot" appears 4 times (case-insensitive), and `<%` appears 0 times.
- The codeword `ANVIL-HEARTH-42` appears only in pfs-harness-dev.md, not in CLAUDE.md, pfs-core.md or pfs-content.md.
- The settings.json node check exits 0 (no hooks key), and `.claude/settings.local.json` is absent.
- All `.claude/` files are LF in both the index and the working tree.

## Deviations from Plan

- pfs-core.md is 94 lines, below the 120-170 target (the hard limit is 199). All required sections are present. It is shorter because it uses compact one-line bullets.
- A few sentences were reworded so that "heroine idea" appears exactly once, as the acceptance criteria require. "heroine ideas" became "heroine concepts" in the parking lot procedure.

## Known Stubs

None. The router marks unbuilt commands with the phase that delivers them, by design.

## Self-Check: PASSED

- All 5 created files exist. Commits 6efb223, dc3e69a and fb38438 are present in `git log`.

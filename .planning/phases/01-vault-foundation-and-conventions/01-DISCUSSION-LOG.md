# Phase 1: Vault Foundation and Conventions - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md. This log preserves the alternatives considered.

**Date:** 2026-12-11
**Phase:** 01-vault-foundation-and-conventions
**Areas discussed:** CLAUDE.md vs GSD, Stat sheet shape, Editor stance, Names & lint strictness

---

## CLAUDE.md vs GSD

| Option | Description | Selected |
|--------|-------------|----------|
| Harness owns root | PFS principles and router at root; GSD guidance moves to rules | |
| Shared, split budget | One root file with trimmed sections for both | |
| GSD owns root | Keep GSD's file; PFS router goes into rules or a skill | ✓ |

| Option | Description | Selected |
|--------|-------------|----------|
| Context by folder | Writing behavior is the default; dev guidance applies only in .planning/scripts/.claude | ✓ |
| One unified persona | Same instructions everywhere | |
| You decide | Claude's discretion | |

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, keep GSD | Keep the GSD guidance, out of the way of writing sessions | ✓ |
| Remove before sharing | Strip GSD from exports | |
| Both | Keep here and exclude from exports | |

Router home:

| Option | Description | Selected |
|--------|-------------|----------|
| Always-on rule file | `.claude/rules/pfs-core.md`, no path scope | ✓ |
| Scoped to series/ | Loads only when a series file is touched | |
| Imported from root | `@import` of `_studio/PFS.md` | |

## Stat sheet shape

- **Properties:** Headline progression, Identity & affiliation, Key stats as numbers, and Relationship fields were all selected.
- **Body stat block:** Markdown tables (selected). Rejected: blue-box code block, or both.
- **Detail:** Scale by role (selected). Rejected: full sheets for everyone, or a per-series choice.
- **Stat keys:** None of the three options offered (per-series declared, fixed generic set, power_score only) was chosen. The author replied in their own words: "Things like 'qi density' are almost never quantified in Chinese fiction. Some assumptions should be rechecked."
- **Follow-up, corrected model** (numbers only where the fiction shows them, ranked qualitative fields for cultivation): "Yes, plus hidden ratings" (selected). Rejected: numbers only when diegetic, or let me explain.

## Editor stance

- **Default:** On by default (selected). Rejected: opt-in, folder-driven only.
- **Pushback:** Direct, then defer (selected). Rejected: harsh editor, gentle.
- **Generation:** 2–4 distinct options (selected). Rejected: one strong pitch, ask first.
- **Praise:** Only specific + earned (selected). Rejected: none.

## Names & lint strictness

- **Filenames:** ASCII file with the true name as alias (selected). Rejected: Unicode filenames, slug files.
- **Romanization:** Pinyin without tone marks (selected). Rejected: tones in display, per-series setting.
- **Lint:** Feed back to Claude (selected). Rejected: block the write, warn only.
- **Author notes:** Yes, on next touch (selected). Rejected: Claude's writes only.

## Claude's Discretion

- `/pfs:` namespace mechanism, exact schema field names, `_studio/` folder names, whether to add a SessionStart hook

## Deferred Ideas

None

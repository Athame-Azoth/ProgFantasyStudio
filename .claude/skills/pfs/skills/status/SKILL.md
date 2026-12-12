---
name: status
description: "List the ProgFantasyStudio /pfs: commands, what each does, and which phase delivers it. Later phases add the readiness-gate report."
disable-model-invocation: true
---

# /pfs:status

Show the author the command table below and the 'Not commands' list. Then say which commands are available now and offer the next sensible step.

If `series/ACTIVE.md` names a series, first run `node scripts/canon-query.mjs summary` and show its line above the table.
Then run `node scripts/canon-query.mjs composition --series <slug>`. If it prints UNSET lines, say that composition is unset and point to `/pfs:promote --direct set composition` (facet and tone menu in `_studio/STUDIO.md`). If it prints WARN or ASK lines, list them.

## Commands

| Command | What it does | Delivered |
|---|---|---|
| `/pfs:status` | This command list now; later also the readiness-gate report (G1-G6) for the active series | Phase 1 (list); Phase 4 (gate report) |
| `/pfs:new-series` | Create a series skeleton with STATE.md and a series CLAUDE.md, mark it active | Phase 2 (available now) |
| `/pfs:promote` | Accept, reject, park or revise numbered proposals; accepted ones become D-#### decisions | Phase 2 (available now) |
| `/pfs:worldbuild` | World stages (core fantasy, geography, history, factions, economy, calendar); `/pfs:worldbuild system` runs the progression-system stages | Phase 4 |
| `/pfs:snapshot` | Freeze a character as an immutable snapshot (in-world time, book/chapter, track) | Phase 5 |
| `/pfs:interview` | Interview or roleplay a character as of a snapshot; also heroine auditions | Phase 5 (auditions Phase 6) |
| `/pfs:protagonist` | Derive MC, central conflict and stakes from the world's fault lines | Phase 6 |
| `/pfs:outline` | Series arc, book outlines, power curve, planned snapshots | Phase 7 |

Not commands (procedures via plain language): brainstorm (logged to a session note), devil's advocate, playtest, parking-lot capture (including heroine ideas), series switch ("switch to <slug>"), recall ("what did we decide about X?"), review-flag clearing, composition changes (through `/pfs:promote --direct set composition`).

## Gate report

Arrives in Phase 4 (G1-G3), extended in Phases 5-7 (G4-G6).

## Troubleshooting

- `/pfs:` commands missing: Claude was launched from a subfolder. Relaunch from the vault root (`claude plugin list` should show `pfs@skills-dir`).
- Editor style missing: run `/output-style Dev Editor`.

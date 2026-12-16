---
name: status
description: "List the ProgFantasyStudio /pfs: commands and show the readiness-gate report (G1-G6) for the active series."
disable-model-invocation: true
---

# /pfs:status

Show the author the command table below and the 'Not commands' list. Then say which commands are available now and offer the next sensible step.

If `series/ACTIVE.md` names a series, first run `node scripts/canon-query.mjs summary` and show its line above the table.
Then run `node scripts/canon-query.mjs composition --series <slug>`. If it prints UNSET lines, say that composition is unset and point to `/pfs:promote --direct set composition` (facet and tone menu in `_studio/STUDIO.md`). If it prints WARN or ASK lines, list them.

## Commands

| Command | What it does | Delivered |
|---|---|---|
| `/pfs:status` | This command list and the readiness-gate report (G1-G6) for the active series | Phase 1 (list); Phase 4 (gate report, available now) |
| `/pfs:new-series` | Create a series skeleton with STATE.md and a series CLAUDE.md, mark it active | Phase 2 (available now) |
| `/pfs:promote` | Accept, reject, park or revise numbered proposals; accepted ones become D-#### decisions | Phase 2 (available now) |
| `/pfs:worldbuild` | World stages (core fantasy, geography, history, factions, economy, calendar, naming); `/pfs:worldbuild system` runs the progression-system stages, ceiling first | Phase 4 (available now) |
| `/pfs:snapshot` | Freeze a character as an immutable snapshot (in-world time, book/chapter, track) | Phase 5 (available now) |
| `/pfs:interview` | Interview or roleplay a character as of a snapshot; also heroine auditions | Phase 5-6 (available now) |
| `/pfs:protagonist` | Derive MC, central conflict and stakes from the world's fault lines | Phase 6 (available now) |
| `/pfs:outline` | Series arc, book outlines, power curve, planned snapshots | Phase 7 (available now) |

Not commands (procedures via plain language): brainstorm (logged to a session note), devil's advocate, playtest, parking-lot capture (including heroine ideas), series switch ("switch to <slug>"), recall ("what did we decide about X?"), review-flag clearing, composition changes (through `/pfs:promote --direct set composition`), playability review ("could a reader play this?"), naming checks and name bans, gate waivers, passes and overrides (through `/pfs:promote --direct`), heroine audition details, roster check, heroine roadmap, bond placement, vault validation (`node scripts/validate.mjs`), snapshot diffing (`node scripts/snapshot-diff.mjs`).

## Gate report

If a series is active, run `node scripts/readiness.mjs --series <slug>` (G1-G6 by default) after the composition check and show the report below the command table.
Point to `series/<slug>/dashboard.base` (cast by tier, latest snapshots, archive, relationships, gates) and `series/<slug>/queries/as-of.md`.

Render one block per gate:

- Heading line: `G<n> <label>: <resolved>/<total> resolved (<covered> covered, <waived> waived) · <state>`.
- `Missing:` every MISSING ID with its text, all of them, grouped by section.
- `Waived:` the WAIVED IDs.
- `Covered:` the COVERED IDs only, on one comma-separated line; mark an ID with `*` when its line says `(needs review)`.

## Cast hints (G4)

Run `node scripts/canon-query.mjs cast --series <slug>` and show these under the G4 block:

- the `COUNT` line;
- every `BASELINE` line (a full sheet without a canon baseline). CA-05 stays MISSING until each has one. Once no `BASELINE` lines remain, the author covers CA-05 through `/pfs:promote` (D-17); never add it automatically;
- every `SYNC` line (a head sheet out of step with its `as_of` snapshot): suggest `/pfs:snapshot <Name>` or a head-sheet fix through `/pfs:promote`;
- `MIRROR` lines as information only (one-sided links are allowed, D-25);
- a `DRIFT` line: say the next `/pfs:promote` will reset `open_questions`.

G4 never requires an MC (D-19).

## Roster (G5)

When the series has heroine notes or any `heroine` or `love-interest` sheet, run `node scripts/canon-query.mjs roster --series <slug>` and show its `ADVISORY`, `GAP`, `OVERLAP` and `WAIVED` lines under the G5 block. They are advisory and never block (D-15, D-21).
For the heroine roadmap, mention `node scripts/canon-query.mjs roadmap --series <slug>`.

## Pacing (G6)

When a canon series outline exists in `series/<slug>/plans/`, run `node scripts/pacing.mjs --series <slug>` and show its flag and `WARN` lines under the G6 block. They are advisory and never block (D-07, D-12).

## Warnings and suggestions

Then list every `STRAY` line (a typo or an orphan ID in a canon note's `covers`) and every `WARN` line, so the author can fix them.

Suggestions, after the blocks:

- For each `READY` line, suggest `/pfs:promote --direct pass gate G<n>` (D-09).
- If G2 is at 100%, or G3 is READY, offer the playability review: say 'could a reader play this?' (D-13).
- For a gate below 100%, name the worldbuild stage that would close the most MISSING items (`/pfs:worldbuild <stage>` or `/pfs:worldbuild system <stage>`; `node scripts/readiness.mjs --series <slug> --stages` shows per-stage counts). Mention waivers (`/pfs:promote --direct waive <ID> <reason>`) for items that do not apply, and overrides (`/pfs:promote --direct override gate G<n> <reason>`) for proceeding below 100%.
- A G5 gap is not a worldbuild stage: name `/pfs:protagonist` or the heroine audition path (`/pfs:interview`, then `/pfs:promote`) instead.
- A G6 gap is not a worldbuild stage: name `/pfs:outline` (series arc and Book 1) instead.

Only `status: canon` notes count; parked ideas and playtest OCs never count.
Gate states and waivers change only through `/pfs:promote` (see `promote/gates.md`).
## Troubleshooting

- `/pfs:` commands missing: Claude was launched from a subfolder. Relaunch from the vault root (`claude plugin list` should show `pfs@skills-dir`).
- Editor style missing: run `/output-style Dev Editor`.

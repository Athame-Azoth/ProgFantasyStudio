---
name: outline
description: Series arc, book outlines, power curve, planned snapshots
disable-model-invocation: true
argument-hint: "[series | book <n> | arc <n> | curve | check]"
---

# /pfs:outline

Arguments: $ARGUMENTS

Plan the story from the world, the cast and the heroine placements. Claude proposes, the author picks or mixes, and `/pfs:promote` makes the result canon.

## 1. Resolve

- Read `series/ACTIVE.md` and the series `STATE.md`. No active series: point to `/pfs:new-series` and stop.
- Read the premise note `series/<slug>/story/<slug>-premise.md`, the MC head sheet (`role: mc` in `series/<slug>/cast/`) and the existing notes in `series/<slug>/plans/`.

## 2. Foundation (principle 3)

- Run `node scripts/readiness.mjs --series <slug> --gate G1,G2,G3,G4 --json`.
- A gate is incomplete when its `pct` is below 100 and its `state` is neither `passed` nor `overridden`. Give a short warning with its missing IDs, then proceed.
- Then run `node scripts/readiness.mjs --series <slug> --gate G5 --json`. If G5 is incomplete, offer exactly the three choices in `.claude/skills/pfs/skills/promote/gates.md` (Planning past an incomplete G5): fill the gap, continue as draft, or record an override.
- On "continue as draft", the work stays in the session note and does not go through promote.

## 3. Mode

Take it from the arguments or the request.

| Mode | Procedure |
|------|-----------|
| `series` (default when no canon series outline exists), `curve` | [power-curve.md](power-curve.md) |
| `book <n>`, `arc <n>` | [book.md](book.md) |
| `check` | Run `node scripts/pacing.mjs --series <slug>` and the audit per [outline.md](../promote/outline.md) § Audit; report; write nothing |

- `book <n>` with no canon series outline: say the series arc comes first and offer it. The author may override; record that in the session `## Log`.
- `book <n>` that already has a canon outline follows book.md § Re-outlining a book.

## 4. Inputs

- The premise's conflict and stakes.
- `node scripts/canon-query.mjs roadmap --series <slug>` and the heroine notes.
- `node scripts/canon-query.mjs cast --series <slug>`.
- The system ceiling and ladder notes, the `realm` notes and the faction notes.
- Load the tone and facet files per `.claude/rules/pfs-core.md` "Tone and facets", and run its re-proposal check.

## 5. Session

At the first numbered proposal, Write `series/<slug>/sessions/<date>-outline-<topic>.md` (`type: session`, `status: draft`, `schema_version: 1`, `series`, `mode: outline`, `session_date`; body per `_studio/schemas/session.md`).
Check the basename with `node scripts/canon-query.mjs check-name --name <basename>`; on a same-day collision append `-2`.

## 6. Close

End on one consolidated proposal, then tell the author to type `/pfs:promote`.

## Never

- Write outline notes, planned snapshots or STATE from here. Only promote writes them.
- Block on a pacing, ceiling or conflict flag.
- Keep a continuously updated draft outline note (D-04).
- Run a chapter-level workflow (D-01).
- Invent numbers.
- Write vault notes through Bash.

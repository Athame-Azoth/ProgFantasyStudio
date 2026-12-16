# Promote: premise and MC (D-03)

One `/pfs:promote` turns an accepted bundle into the canon premise note plus the MC head sheet and its baseline snapshot.

## When this applies

An accepted `Premise: <title>` and/or `MC: <name>` proposal from `/pfs:protagonist`.

## Before the confirmation

1. Premise name: run `node scripts/canon-query.mjs check-name --name <slug>-premise`. The note is `series/<slug>/story/<slug>-premise.md`, schema `_studio/schemas/premise.md`; there is one per series.
2. MC: the head sheet and baseline follow [cast.md](cast.md) unchanged, with these values: `role: mc`, `sheet_detail: full`, and `## Wants, wounds and goals` filled with Want, Wound and Goal. Omit `faction` when the MC is unaffiliated (D-19). The baseline sits at story start.
3. Foundation: run `node scripts/readiness.mjs --series <slug> --gate G1,G2,G3,G4 --json`. A gate is incomplete when `pct` is below 100 and `state` is neither `passed` nor `overridden` (see Incomplete foundation below).
4. A premise accepted without any MC, or an MC without a premise, is allowed: say which G5 items stay missing.

## The confirmation

One confirmation (promote step 6) lists:

- the decisions, one per accepted proposal (`area: premise` for the premise, `area: cast` for the MC)
- the premise note (create)
- the MC head sheet, the baseline snapshot and any mirrors (cast.md rules)
- the `covers` IDs on each note: PC-01 and PC-04 to PC-07 belong on the premise note, PC-02 and PC-03 on the head sheet
- the STATE bookkeeping, including `phase: protagonist` (D-22; forward only, `state.md` § Phase) and `gate_g5: in-progress` when G5 is `not-started`

## Writes, in order (after the yes)

1. The decisions (already written in promote step 4).
2. The premise note: `type: premise`, `status: canon`, `schema_version: 1`, `series`, `characters` (quoted links, the MC first), `covers`, `sources: ["[[<decision>]]"]`. Body: H1, then `## Premise`, `## Central conflict`, `## Stakes`, `## Fault lines and exploits` (wikilinks, each exploit labelled `written` or `inferred`), `## Antagonistic force`, `## Room to climb`, `## Open questions`. The optional `## Bond ladder` and `## Group integration` sections are added only when the author gave them.
3. The MC baseline snapshot (cast.md).
4. The MC head sheet (cast.md).
5. Accepted mirrors (cast.md).
6. STATE last.

Declining the premise note line declines its decision (promote step 6 rules). The MC lines follow the cast.md decline rules.

## Incomplete foundation

When any of G1-G4 is incomplete at promote time:

- Add the line `Override: premise derived with incomplete <gates>.` under `## Consequences` of the premise decision, written with the decision.
- Add `- <date> [[<decision basename>]]: premise derived before <gates> were complete (author override)` under STATE `## Overrides`, replacing the `(none)` placeholder.
- Do not set any `gate_g*: overridden`. Overriding a gate is its own `--direct` change ([gates.md](gates.md)).

## Revising a premise

When a canon premise note already exists, Edit the same note under a new decision, add that decision to its `sources`, then run [impact.md](impact.md). Never write a second premise note. Snapshot-owned keys on an existing MC change through `/pfs:snapshot`, not here.

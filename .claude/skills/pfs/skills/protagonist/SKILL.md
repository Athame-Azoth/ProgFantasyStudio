---
name: protagonist
description: Derive MC, central conflict and stakes from the world's fault lines
disable-model-invocation: true
argument-hint: "[idea]"
---

# /pfs:protagonist

Arguments: $ARGUMENTS

Derive the MC, the central conflict and the stakes from the finished world (principle 3). Claude proposes bundles; the author picks or mixes; `/pfs:promote` makes the result canon.

## 1. Resolve

- Read `series/ACTIVE.md` and the series `STATE.md`. No active series: point to `/pfs:new-series` and stop.
- Glob `series/<slug>/story/<slug>-premise.md` and Grep the head sheets in `series/<slug>/cast/` for `role: mc`. If a canon premise note or MC sheet exists, say so and ask whether this is a revision before going on.

## 2. Foundation (HER-01)

- Run `node scripts/readiness.mjs --series <slug> --gate G1,G2,G3,G4 --json`.
- A gate is incomplete when its `pct` is below 100 and its `state` is neither `passed` nor `overridden`. List the missing IDs of each incomplete gate in a short warning, then PROCEED.
- This command fills G5, so never refuse here and never offer the fill, draft or override choices.

## 3. Inventory

Canon notes only; cite every entry by wikilink.

- **Fault lines:** the notes covering CW-02 (central fault line) and CW-10 (live faction tension), faction agendas, and history that still shapes the present.
- **Exploits:** what the system notes leave open around the ceiling (CP-03), bottlenecks (CP-04), costs (CP-05), resources (CP-06) and cross-tier fights (CP-10). Label each one `written` (the note says it) or `inferred` (Claude reads it into the rules).
- An inferred exploit needs its own accepted proposal before the premise rests on it.

## 4. Existing ideas (D-02)

- Gather the argument, the author's ideas in session notes, and `parking/` notes with `idea_kind` plot or character.
- Turn them into ONE author bundle, checked against the world. Mark every part that has no fault line or exploit behind it `NO BACKING`. With no existing idea, skip this.
- If the series declares `relationship.harem` or `relationship.gacha-roster`, also read the canon notes in `heroines/` and the parked heroine concepts. Each bundle notes which of them it naturally meets or clashes with. Heroines never bend the MC (D-04).

## 5. Open the log

- Load the tone and facet files per `.claude/rules/pfs-core.md` "Tone and facets", and run its re-proposal check on the conflict, stakes and MC.
- At the first numbered proposal, Write `series/<slug>/sessions/<date>-brainstorm-premise.md` (`type: session`, `status: draft`, `schema_version: 1`, `series`, `mode: brainstorm`, `session_date`; body per `_studio/schemas/session.md`). Check the basename with `node scripts/canon-query.mjs check-name --name <basename>`; on a same-day collision append `-2`.

## 6. Bundles (D-01)

Offer 2-4 complete bundles as `### P<n>: <title>` proposals with `Ruling: open`, appended in the same turn. They differ on real axes (which fault line, which exploit), and the genre default for this tone is labelled as such. Each bundle lists:

- **MC:** concept, want, wound, goal, start tier, faction or unaffiliated
- **Conflict**
- **Stakes:** who beyond the MC gains or loses
- **Antagonistic force** and its own goal
- **Room to climb**
- **Fault lines and exploits used** (wikilinks, each exploit `written` or `inferred`)
- **Unbacked parts** (`NO BACKING`, or none)
- **Heroines met or clashed** (harem and roster series only)

Say the author may mix parts across bundles. End with 1-3 questions.

## 7. Pick or mix

When the author picks or mixes, run the re-proposal check again and add two new proposals:

- `### P<n>: Premise: <title>`, then `Ruling: open`, then `Covers: PC-01, PC-04, PC-05, PC-06, PC-07`
- `### P<n>: MC: <name>`, then `Ruling: open`, then `Covers: PC-02, PC-03`

- List an ID only when the proposal's content satisfies it (`_studio/checklists/core-protagonist.md`).
- Generated names follow `.claude/skills/pfs/skills/worldbuild/naming.md`, including `check-names`.
- Offer "reject the rest" for the unused bundles.
- To rule on the proposals, the author types `/pfs:promote`.

## Never

- Write or edit canon notes or STATE from here.
- Refuse because a gate is incomplete.
- Invent numbers the fiction does not show.
- Let heroines bend the MC.
- Write vault notes through Bash.

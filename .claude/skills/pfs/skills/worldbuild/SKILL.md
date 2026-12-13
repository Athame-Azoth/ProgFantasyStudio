---
name: worldbuild
description: "World stages (core fantasy, geography, history, factions, economy, calendar, naming); /pfs:worldbuild system runs the progression-system stages, ceiling first"
disable-model-invocation: true
argument-hint: "[system] [<stage>]"
---

# /pfs:worldbuild

Arguments: $ARGUMENTS

Stage-by-stage world and system design through dialogue. Claude proposes; the author promotes. Worldbuild never writes canon.
Every progress-dependent choice reads `readiness.mjs` output, never Claude's own judgement of what is done.

## 1. Load

- Read `series/ACTIVE.md`. If no series is active, tell the author to run `/pfs:new-series` and stop.
- Read `series/<slug>/STATE.md`.
- Read the tone and facet files per `.claude/rules/pfs-core.md` "Tone and facets".
- Run `node scripts/readiness.mjs --series <slug> --stages`. Each `STAGE <group> <stage> <covered>/<total>` line is that stage's core progress; the `NEXT world` and `NEXT system` lines name the first unfinished stage of each group.

## 2. Pick the stage

- World stages, in suggested order: `core-fantasy, geography, history, factions, economy, calendar, naming`.
- System stages, in suggested order: `ceiling, ladder, costs, paths, resources, cross-tier`.
- No arguments: the `NEXT world` stage. `system`: the `NEXT system` stage.
- `<stage>` or `system <stage>`: that stage. Jumping ahead is allowed (D-01, D-03).
- Unknown stage: list the stages of that group with their `STAGE` counts and ask which one.
- `NEXT world none` (or `NEXT system none`): say every stage of that group is resolved and suggest `/pfs:status` for the gate report.
- Propose the stage in one line and wait for the author's yes before starting.

## 3. Ordering warnings

Check these against the `STAGE` lines before starting:

- (a) A world stage other than core-fantasy while `STAGE world core-fantasy` is `0/<n>`: warn "core fantasy has no canon yet; everything rests on it" (D-01).
- (b) A system stage other than ceiling while `STAGE system ceiling` is `0/1`: warn "ceiling first: no canon ceiling (CP-03) yet" (D-03, WLD-02).
- (c) Any system stage while `STAGE world core-fantasy` or `STAGE world factions` is `0/<n>`: warn that the world under the system is thin (D-04). G1 is never required here; refusal bites at planning (protagonist, outline).

Proceed only on the author's yes. Then open the stage session note and record the override as the first `## Log` entry: `Override (D-01): "<author's words>"` (or `Override (D-03)`, `Override (D-04)`).
These overrides get no decision note and no STATE edit.

## 4. Run the stage

- Read the stage's section in [world-stages.md](world-stages.md) or [system-stages.md](system-stages.md). The naming stage also follows [naming.md](naming.md).
- Run `node scripts/readiness.mjs --series <slug> --gate G1` (world stage) or `--gate G2,G3` (system stage).
- From its `MISSING` lines pick this stage's items: CW items whose section is the stage, CP items mapped to the stage in system-stages.md, and facet items whose text belongs to the stage (D-05; there is no static facet map, judge from the text).
- Read each declared facet's `prompts.md` and steer the dialogue toward the uncovered items.
- Use the pfs-core turn shape (2-4 options on real axes, genre default labelled, 1-3 questions) and run the re-proposal check before each proposal.

## 5. Session note (D-06)

- One note per stage: `series/<slug>/sessions/<date>-worldbuild-<stage>.md`; system stages `<date>-worldbuild-system-<stage>.md`; naming `<date>-worldbuild-naming-<culture>.md`.
- Frontmatter `type: session`, `status: draft`, `schema_version: 1`, `series`, `mode: worldbuild`, `session_date`; body per `_studio/schemas/session.md`.
- Open it at the first numbered proposal, or at an override. Check the basename first with `node scripts/canon-query.mjs check-name --name <basename>`; on a same-day collision append `-2`, `-3`.
- Every proposal is `### P<n>: <title>` plus `Ruling: open`. When it would cover checklist items, add `Covers: <IDs>` directly after the Ruling line, using only IDs the readiness output printed.
- Append proposals in the same turn they are made.
- Changing stage closes the note and opens a new one; say so.

## 6. Checkpoint

At the end of every stage, or when the author stops, follow [checkpoint.md](checkpoint.md).

## Other modes

- Playtest or playability review ("could a reader play this?", "roll up an OC"): [playtest.md](playtest.md).
- Devil's advocate ("poke holes in this"): [devils-advocate.md](devils-advocate.md).

## Never

- Write or edit canon notes or STATE. Canon changes only through `/pfs:promote` (D-02).
- Invent numbers the fiction does not show.
- Compute `t_*` values by hand; use `node scripts/canon-query.mjs date`.
- Put a series name in harness files.
- Write vault notes through Bash.

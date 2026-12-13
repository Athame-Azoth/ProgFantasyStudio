# Gates, coverage and waivers

Used by /pfs:promote (SKILL.md step 6 and direct.md).
STATE is canon, so gate states and `gate_waived` change only through a decision. Coverage changes only when promote writes `covers` on canon notes.
Readiness is computed by `node scripts/readiness.mjs` (read-only); only `status: canon` notes count, and parked ideas and playtest OCs never do.

## Covers on canon notes (D-07)

- In SKILL.md step 6, for each canon note to create or change, union the checklist IDs from the accepted proposal's `Covers:` line (plus any the author names) into the note's `covers:` flat list. Create the list if absent. Never remove an ID unless a decision says so.
- Validate first with `node scripts/readiness.mjs --series <slug> --json`: every ID must appear in some gate's `covered`, `waived` or `missing` list.
- An unknown or malformed ID is shown to the author to fix or drop. It is never written.
- Show the IDs in the step-6 confirmation line, for example `series/<slug>/world/Geography.md, change, adds the river trade routes (D-0014), covers CW-04, SX-03`.
- Gate bump: if any newly covered ID belongs to a gate whose STATE value is `not-started`, add `gate_g<n>: in-progress` to the STATE bookkeeping line of the same confirmation. No separate decision is needed; the covering decision is the trail.
- Outline coverage (G6): OL-01..OL-03 go on the canon series outline note, OL-04..OL-07 on the canon Book 1 outline note. Later books carry no OL IDs (D-15). Planned snapshots never cover an item. A re-outline that reopens the conflict mix or the continuity check names in its decision the OL IDs it removes, and adds them back only after the new check.

## Waive an item (D-10)

`/pfs:promote --direct waive <ID> <reason>`, for example `waive XR-04 no crafting in this series`.

- Validate the ID as above. If it is already covered, say so and ask whether to waive it anyway.
- Show the planned decision and STATE change and get ONE confirmation (direct.md step 4).
- Decision topic `waive-<id in lowercase>` (e.g. `<slug>-D-0014-waive-xr-04.md`), `area: gates`, `affects: ["[[series/<slug>/STATE|STATE]]"]`, the author's reason quoted under `## Decision`.
- STATE: append the ID to `gate_waived` (create the flat list if absent), add the `## Established` line, set `last_decision`.
- `/pfs:promote --direct unwaive <ID>` is the reverse: decision topic `unwaive-<id in lowercase>`, remove the ID from `gate_waived`.

## Pass a gate (D-09)

`/pfs:promote --direct pass gate G<n>`.

- Run `node scripts/readiness.mjs --series <slug> --gate G<n> --json`.
- If `pct` is 100:
  - For G3, first offer the playability review ([playtest.md](../worldbuild/playtest.md) § Playability review) unless a `series/<slug>/sessions/*-review-playability.md` note already exists. The author may decline.
  - Decision topic `pass-gate-g<n>`, `area: gates`, `affects: ["[[series/<slug>/STATE|STATE]]"]`.
  - STATE: `gate_g<n>: passed`, the `## Established` line, `last_decision`.
- If below 100%: list the MISSING IDs with their text and offer three choices:
  - fill the gap (point to `/pfs:worldbuild <stage>` or `/pfs:worldbuild system <stage>`; `node scripts/readiness.mjs --series <slug> --stages` names the next stage; for G5, `/pfs:protagonist` and the heroine audition path; for G6, `/pfs:outline`),
  - waive items (above),
  - override the gate (below).

## Override a gate (D-09)

`/pfs:promote --direct override gate G<n> <reason>`.

- Run `node scripts/readiness.mjs --series <slug> --gate G<n> --json` for the resolved/total figures.
- Decision topic `override-gate-g<n>`, `area: gates`, `affects: ["[[series/<slug>/STATE|STATE]]"]`, the author's words quoted under `## Decision`, the MISSING IDs listed under `## Consequences`.
- STATE: `gate_g<n>: overridden`; in `## Overrides`, replace the `(none)` placeholder (or append) with `- G<n> overridden at <resolved>/<total> ([[<decision basename>]]): "<author's words>"`; the `## Established` line; `last_decision`.
- An overridden gate still reports its MISSING items in `/pfs:status`.

## Planning past an incomplete G5

Use when work that consumes G5 is requested (series arc, book outline, bond or plot beats beyond placement) and `node scripts/readiness.mjs --series <slug> --gate G5 --json` shows `pct` below 100 and the state is not `passed` or `overridden`.

Show the MISSING IDs with their text and offer exactly three choices:

- **fill the gap**: PC-01 and PC-04..07 through `/pfs:protagonist`; PC-02 and PC-03 through the MC promote; HM items through an audition with `/pfs:interview`, then `/pfs:promote`.
- **continue as draft**: the output stays in a session note or at `draft`/`proposed`; no gate changes.
- **record override**: `/pfs:promote --direct override gate G5 <reason>` (Override a gate, above).

Not used for `/pfs:protagonist`, auditions, heroine promote or placement; those fill G5.

## Worldbuild ordering overrides

Skipping or reordering worldbuild stages (D-01, D-03, D-04) is not a gate override. Those are recorded in the stage session note's `## Log` and need no promote.

## Never

- Change a gate state or `gate_waived` without a decision.
- Pass a gate below 100%.
- Write a `covers` ID that readiness does not know.

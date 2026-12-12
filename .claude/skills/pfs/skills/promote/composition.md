# Composition check (facets, tone, primary axis)

Used by /pfs:promote (SKILL.md step 6 and direct.md) and by /pfs:new-series.
Composition is canon in `series/<slug>/STATE.md` and changes only decision first (D-15, D-25).

## Run

- Work out the resulting values: the current STATE values with the change applied.
- Run `node scripts/canon-query.mjs composition --facets <comma list> --tone <tone-id> [--primary <facet-id>]`.
- To review the current state, run `node scripts/canon-query.mjs composition --series <slug>`.
- Facet and tone menu: `_studio/STUDIO.md` (Facets and Tones tables).

## Read the result

- `OK`: nothing to raise.
- `IMPLIED primary_axis=<id>`: write that value without asking.
- `ASK primary_axis: <a> | <b>`: ask which facet drives `realm_tier`; the others become secondary axes. Propose a one-line link rule between them (checklist item CP-09).
- `WARN conflict <a> x <b>` and `WARN family ...`: read `## Combines with` in each facet's `_studio/facets/<id>/MODULE.md`. State the conflict and why it matters in one or two sentences, cite that MODULE path, offer one or two fixes, then accept the author's call (D-03). Nothing is hard-blocked. Keeping a warned combination is an override.
- `WARN requires ...`, `WARN primary ...`, `WARN core ...`: say what is missing or wrong and offer the fix.
- `WARN unknown <id>` / `WARN unknown-tone <id>`: no such facet or tone file. Show the menu and ask for a valid ID. A new tone is added by writing a file in the format of `_studio/schemas/tone.md` first (D-11).
- `UNSET facets` / `UNSET tone`: composition is not set yet.

## Record

- Decision note: quote the author's words for every kept warning under `## Decision`, and list each as `Override: <finding line>` under `## Consequences`.
- STATE frontmatter: set `facets` (plain IDs as quoted strings, never wikilinks, never `_core-progression`), `tone`, `primary_axis`.
- STATE body: rewrite the `## Composition` section as these lines:
  - `Facets: <ids>`
  - `Tone: [[_studio/tones/<tone>|<Display>]]`
  - `Primary axis: <id>`
  - `Heat: unset (Phase 6)`
  - `Tweaks: <series adjustments or none>` (D-12)
- For each override, add `- <YYYY-MM-DD> [[<decision basename>]]: kept <finding line> (override)` under `## Overrides` (replace `(none)`).
- Update `last_decision` and the `## Established` line as usual.

## After a facet change

Composition changes never run the impact pass on STATE.
When facets change after canon notes exist, add an open question `- [ ] OQ-NN Facet change in [[<decision basename>]]: review notes built on <removed or added facet>` and list candidate notes in chat. Claude lists; the author decides.

## Never

- Write `heat` (Phase 6, D-17).
- Write composition without a decision.
- Add facets as wikilinks.
- Hard-block a combination.

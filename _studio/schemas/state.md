---
type: schema
status: canon
schema_version: 1
schema_for: state
---

# Series state schema

## Purpose

`series/<slug>/STATE.md` is the single machine record of a series: identity, composition (facets, tone, heat, primary axis), world-first phase, gate status, the latest decision, and open questions.

It is `status: canon` (D-25). Facets, tone and heat are binding and change only through `/pfs:promote`. Promote also updates the bookkeeping fields (`last_decision`, `## Established`, `## Open questions`) as part of its single canon confirmation.

`/pfs:new-series` writes it from `_studio/skeleton/SKELETON.md` with `facets: []` and `tone`, `heat` and `primary_axis` set to `unset`. Its optional composition step, or later `/pfs:promote --direct set composition`, fills `facets`, `tone` and `primary_axis`, always decision first. `facets` holds plain facet IDs from `_studio/facets/` (never links; `_core-progression` is implicit). `heat` and `heroine_pacing` are set with `/pfs:promote --direct set composition`, decision first.

Link it by path (`[[series/<slug>/STATE|STATE]]`), never by bare basename.

## Flat, not nested

Gates are six flat fields, `gate_g1` to `gate_g6`. Overrides are recorded in the `## Overrides` body list plus a decision note, never as nested YAML.

Gate states move `not-started` -> `in-progress` (first covered item) -> `passed` (100% resolved and the author confirms, D-09) or `overridden` (below 100%, decision plus an `## Overrides` line). All changes go through `/pfs:promote`.

## Phase

Order: premise, world, system, cast, protagonist, outline, drafting.

Forward only: after a promote run, `phase` is the later of its current value and the latest stage among the canon notes that run created or changed.

| Note type | Phase |
|-----------|-------|
| world, faction, location, item, glossary | world |
| system, realm, technique | system |
| character, snapshot, heroine | cast |
| premise | protagonist |
| outline | outline |

`drafting` is reserved: no v1 workflow sets it.
Phase is informational; readiness gates, not phase, control planning.
Composition-only, waiver and gate changes leave it alone.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `state` |
| `status` | required | Always `canon` |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `display_name` | required | Series title |
| `logline` | required | One-line series pitch |
| `phase` | required | premise, world, system, cast, protagonist, outline, drafting |
| `tone` | required | Tone profile, or `unset` |
| `heat` | required | Heat level, or `unset` |
| `primary_axis` | required | Primary progression axis, or `unset` |
| `gate_g1` | required | G1 World: not-started, in-progress, passed, overridden |
| `gate_g2` | required | G2 System |
| `gate_g3` | required | G3 Reader-playability |
| `gate_g4` | required | G4 Cast |
| `gate_g5` | required | G5 Protagonist/Conflict |
| `gate_g6` | required | G6 Outline |
| `created` | required | Real-world date the series was created |
| `aliases`, `tags`, `cssclasses` | optional | Obsidian defaults |
| `facets` | optional | Declared genre facets; `[]` when unset |
| `heroine_pacing` | optional | Heroine pacing preset or `unset`; added by promote when absent |
| `last_decision` | optional | Most recent decision ID (`D-####`), or empty |
| `gate_waived` | optional | Checklist IDs waived as not applicable (D-10), e.g. `[XR-04]`; each has a D-#### decision |
| `open_questions` | optional | Count of unchecked `- [ ]` items under `## Open questions`; set by /pfs:promote in its STATE bookkeeping so the Bases dashboard can show it (D-21); `canon-query cast` prints a DRIFT line when it differs from the body |

## Ordering fields

None; there is one STATE.md per series.

## Body sections

- `# <Title>: series state` (H1)
- `## Composition`: facets, tone (path link to the tone file), primary axis, heat, heroine pacing, and series tone tweaks (D-12)
- `## Established`: one line per accepted decision, `- [[<decision basename>]]: <one-line summary>`
- `## Open questions`: `- [ ] OQ-01 <question> (from [[<decision>]])`; the SessionStart hook counts unchecked items
- `## Parking lot`: pointer to `[[series/<slug>/parking/PARKING|PARKING]]`
- `## Overrides`
- `## Next step`

```yaml pfs-schema
type: state
version: 1
required: [type, status, schema_version, series, display_name, logline, phase, tone, heat, primary_axis, gate_g1, gate_g2, gate_g3, gate_g4, gate_g5, gate_g6, created]
optional: [aliases, tags, cssclasses, facets, last_decision, gate_waived, open_questions, heroine_pacing]
statuses: [canon]
```

```yaml pfs-example
type: state
status: canon
schema_version: 1
series: demo
display_name: "Demo Series"
logline: "A one-line pitch for the series."
phase: premise
facets: []
tone: unset
heat: unset
heroine_pacing: unset
primary_axis: unset
gate_g1: not-started
gate_g2: not-started
gate_g3: not-started
gate_g4: not-started
gate_g5: not-started
gate_g6: not-started
last_decision: ""
created: 2026-01-15
```

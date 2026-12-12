---
type: schema
status: canon
schema_version: 1
schema_for: skeleton
---

# Series skeleton

## How it is used

Only `/pfs:new-series` reads this doc. Claude substitutes `{{slug}}`, `{{title}}`, `{{logline}}` and `{{date}}` (the real-world ISO date, `YYYY-MM-DD`) in each body below, then Writes each file with the Write tool so the frontmatter lint checks it.

The double braces are placeholders, not Templater syntax. Inside YAML double quotes, a `"` in the title or logline is written as `\"`.

The bodies are fenced, not real files, so a placeholder CLAUDE.md never lazy-loads as instructions and the template notes never appear in Obsidian, Bases or the lint.

## Folders

```text series-folders
sessions
decisions
parking
world
system
cast
```

Each folder except `parking/` gets an empty `.gitkeep` (written with Write), because git does not track empty folders. `parking/` gets `PARKING.md`. Later phases add `heroines/`, `story/` and `plans/`.

## Files

````md series-file STATE.md
---
type: state
status: canon
schema_version: 1
series: {{slug}}
display_name: "{{title}}"
logline: "{{logline}}"
phase: premise
facets: []
tone: unset
heat: unset
primary_axis: unset
gate_g1: not-started
gate_g2: not-started
gate_g3: not-started
gate_g4: not-started
gate_g5: not-started
gate_g6: not-started
last_decision: ""
created: {{date}}
---
# {{title}}: series state

## Composition

Facets, tone and primary axis: unset. Set them with /pfs:promote --direct set composition (menu in _studio/STUDIO.md); heat stays unset until Phase 6. Once set they are canon and change only through /pfs:promote.

## Established

(none yet; `/pfs:promote` adds one line per accepted decision)

## Open questions

(none yet)

## Parking lot

See [[series/{{slug}}/parking/PARKING|PARKING]]. Parked ideas are not canon and do not count toward readiness gates.

## Overrides

(none)

## Next step

World before plot: start with the core fantasy of the world.
````

````md series-file CLAUDE.md
# {{title}} (series `{{slug}}`)

Series-local pointers. The always-loaded rules in `.claude/rules/pfs-core.md` still apply.

## Read first

- `series/{{slug}}/STATE.md`: composition, phase, gates, open questions, latest decision. It is canon; change it only through `/pfs:promote`.

## Canon

- Only notes with `status: canon` bind. Session notes are drafts. Parked ideas in `parking/` are not canon.
- Every canon edit cites its decision in `sources`. Decisions live in `decisions/` as `{{slug}}-D-####-<topic>.md` and are never deleted.
- Never edit canon without the author's go-ahead.

## Folders

- `sessions/`: dialogue logs with numbered proposals (grammar in `_studio/schemas/session.md`)
- `decisions/`: one decision note per ruling
- `parking/`: early plot ideas and heroine concepts; index `parking/PARKING.md`
- `world/`, `system/`, `cast/`: content notes

## Links

- Link fixed files by path: `[[series/{{slug}}/STATE|STATE]]`.
- Link decisions by full basename: `[[{{slug}}-D-0001-<topic>]]`.
````

````md series-file parking/PARKING.md
# Parking lot

Ideas parked for later. Nothing here is canon, and nothing here counts toward readiness gates or the world-first order. Un-park an idea through `/pfs:promote`.

```base
filters:
  and:
    - file.inFolder("series/{{slug}}/parking")
    - 'type == "parking"'
views:
  - type: table
    name: Parked ideas
    order:
      - file.name
      - idea_kind
      - status
      - sources
```

Without Obsidian, the parked ideas are the plain notes in this folder.
````

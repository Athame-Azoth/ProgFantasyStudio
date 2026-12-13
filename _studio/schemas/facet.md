---
type: schema
status: canon
schema_version: 1
schema_for: facet
---

# Facet schema

## Purpose

A facet is a composable genre module in `_studio/facets/<facet_id>/`. Its `MODULE.md` is the one-page summary loaded with series context; the five deeper files (type `facet-part`, see `facet-part.md`) load only when a skill needs them (D-05).

A series declares its facets in the STATE `facets` list. `_core-progression` is implicit for every series and is never listed.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `facet` |
| `status` | required | `canon`; `draft` while the facet is being written |
| `schema_version` | required | 1 |
| `facet_id` | required | Facet ID; equals the folder name |
| `facet_family` | required | core, progression, interface, relationship, skin |
| `display_name` | required | Readable facet name |
| `checklist_prefix` | required | Checklist ID prefix from the table below |
| `conflicts_with` | required | Plain facet IDs (not links); symmetric: if A lists B, B lists A. `[]` when none |
| `requires` | required | Plain facet IDs (not links) this facet needs. `[]` when none |
| `aliases`, `tags`, `cssclasses` | optional | Obsidian defaults |

## Facet catalogue and checklist prefixes

IDs never change. A new facet takes a new prefix. No prefix starts with `G` or equals `OQ` or `D`, so checklist IDs never collide with gate, open-question or decision IDs.

| Facet ID | Family | Display name | Prefix |
|---|---|---|---|
| `_core-progression` | core | Core progression | CP |
| `progression.cultivation-realms` | progression | Cultivation realms | CR |
| `progression.custom-cultivation` | progression | Custom cultivation | CC |
| `progression.levels-classes` | progression | Levels and classes | LC |
| `progression.dungeon-core` | progression | Dungeon core | DC |
| `progression.tower-climb` | progression | Tower climb | TC |
| `progression.crafting` | progression | Crafting | CF |
| `interface.system-ui` | interface | System UI | SU |
| `interface.none` | interface | No interface | IN |
| `relationship.none` | relationship | No relationship structure | RN |
| `relationship.harem` | relationship | Harem | HM |
| `relationship.gacha-roster` | relationship | Gacha roster | GR |
| `skin.xianxia` | skin | Xianxia | SX |
| `skin.western-fantasy` | skin | Western fantasy | SW |
| `skin.sci-fi` | skin | Sci-fi | SS |
| `skin.modern` | skin | Modern | SM |
| `skin.eldritch` | skin | Eldritch | SE |

## Composition rules

`node scripts/canon-query.mjs composition` evaluates these rules. Every finding is a warning the author may override; the override is recorded in the decision trail and the STATE `## Overrides` section (D-03). Nothing is hard-blocked.

- **Family cardinality (D-01, D-18).** Progression: one or more. Interface: exactly one. Relationship: one or more. Skin: one or more (at most two recommended; eldritch is written as an overlay).
- **Primary axis (D-01).** With two or more progression facets, `primary_axis` must name one of them; it drives `realm_tier` and the others are secondary axes. With exactly one, it is implied.
- **Conflicts (`conflicts_with`, symmetric).**
  - `progression.cultivation-realms` x `progression.custom-cultivation`
  - `interface.system-ui` x `interface.none`
  - `relationship.none` x `relationship.harem`
- `relationship.gacha-roster` may be declared with every other relationship facet: `relationship.harem` (D-18) and `relationship.none` (author decision 2026-12-12). It should not be declared alone; pair it with one of them so the romance expectation is explicit (prose and checklist GR-09, not a composition warning).
- **Cautions (prose only, no frontmatter conflict, never a warning).** `progression.custom-cultivation` with `skin.xianxia` risks xianxia anchors bleeding into a bespoke ladder (D-19).
- The reason for each conflict or caution lives in the MODULE body's `## Combines with` section, which Claude reads when a warning appears.

## Checklist format

Items in each facet's `checklist.md` are one per line:

`- [ ] <PREFIX>-NN [G<n>] <item>`

Regex: `^- \[ \] ([A-Z]{2,3}-\d{2}) \[(G[1-6])\] (.+)$`

- Numbered from 01. IDs never renumber.
- A retired item keeps its line, with ` (retired)` appended.
- Gate tags: progression and interface items are mostly `[G2]` System; skin and world-structure items `[G1]` World; reader-path items `[G3]` Reader-playability; relationship items are `[G4]` Cast (gacha-roster and `relationship.none`), except the harem heroine items, which are `[G5]` Protagonist/Conflict; harem progression coupling (HM-07) stays `[G2]`.
- Phase 4 `readiness.mjs` consumes these items.

## MODULE.md body sections

- `# <Display name>` (H1)
- `## Summary` (3-6 sentences)
- `## What it adds`
- `## Combines with`
- `## Files`: path links to the five parts, e.g. `[[_studio/facets/skin.eldritch/conventions|conventions]]`

Target 60 lines or fewer.

## Ordering fields

None.

## Body sections

See `## MODULE.md body sections` above.

```yaml pfs-schema
type: facet
version: 1
required: [type, status, schema_version, facet_id, facet_family, display_name, checklist_prefix, conflicts_with, requires]
optional: [aliases, tags, cssclasses]
statuses: [draft, canon]
```

```yaml pfs-example
type: facet
status: canon
schema_version: 1
facet_id: progression.cultivation-realms
facet_family: progression
display_name: "Cultivation realms"
checklist_prefix: CR
conflicts_with: ["progression.custom-cultivation"]
requires: []
```

---
type: facet-part
status: canon
schema_version: 1
facet_id: progression.dungeon-core
facet_part: sheet-fields
---

# Dungeon core: sheet fields

## Fields

| Field | Kind | Use |
|---|---|---|
| `realm` | text | The core's rank or grade label |
| `realm_tier` | int | Core rank as an integer on the primary ladder |
| `grade` | text | Grade label of a monster, trap or loot item |
| `grade_tier` | int | Integer ordering of those grades |
| `species` | text | What the core is (crystal, seed, spirit) or a delver's species |
| `bonds` | links | The companion or familiar, and bonded delvers |

## Body tables

Floors:

| Floor | Theme | Guardian | Traps |
|---|---|---|---|

Monster roster:

| Monster | Grade | Upkeep | Evolution |
|---|---|---|---|

## Numbers

Use numbers (essence totals, monster levels, floor counts) only if the series shows them on the page. If it does, pair this facet with `progression.levels-classes` and use its `level` and `stat_*` fields. Otherwise keep core rank, grade and evolution qualitative.

---
type: facet-part
status: canon
schema_version: 1
facet_id: relationship.gacha-roster
facet_part: sheet-fields
---

# Gacha roster: sheet fields

## Fields

| Field | Kind | Use |
|---|---|---|
| `grade` | text | Rarity label (for example 5-star, SSR) |
| `grade_tier` | int | Integer order of the rarity ladder |
| `path` | text | Unit class or role |
| `bonds` | list of links | The unit's bonds, to the summoner and to other units |
| `bond_stage` | text | Current bond level label |
| `bond_stage_rank` | int | Integer order of that bond level |
| `faction` | link | Origin faction or roster grouping |
| `species` | text | Species or race, when units come from different peoples or worlds |

## Body tables

Roster (one table per series, in the series system or roster note):

| Unit | Rarity | Element | Role | Bond level |
|---|---|---|---|---|
| | | | | |

Ascension (one table per unit, in the unit's sheet):

| Stage | What changes |
|---|---|
| | |

## Numbers

- Rarity stars and bond levels are integers for ordering.
- Other numbers (summon rates, currency, stat values) appear only if the series shows them in the fiction.

## Proposed for Phase 5

- `element`: the unit's element (Phase 5 registers).

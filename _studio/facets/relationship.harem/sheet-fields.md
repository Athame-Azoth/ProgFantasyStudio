---
type: facet-part
status: canon
schema_version: 1
facet_id: relationship.harem
facet_part: sheet-fields
---

# Harem: sheet fields

## Fields

| Field | Kind | Use |
|---|---|---|
| `role` | text | `heroine` for each roster heroine |
| `bond_stage` | text | Current bond stage label from the series ladder |
| `bond_stage_rank` | int | Integer order of that stage (1 Meet ... 5 Commitment by default) |
| `bonds` | list of links | Her bonds, to the MMC and to other heroines |
| `faction` | link | The faction she belongs to or answers to |
| `path` | text | Her class, pathway or cultivation path in the series system |
| `rivals` | list of links | Rivals, including heroines she competes with |

## Body tables

Bond stages (one table per series, in the series system or relationship note):

| Rank | Label | Trigger | What changes |
|---|---|---|---|
| 1 | Meet | | |
| 2 | Friction or test | | |
| 3 | Shared crisis | | |
| 4 | Vulnerability reveal | | |
| 5 | Commitment | | |

Distinctness matrix (one row per heroine; no two rows may match on every column):

| Heroine | Voice | Goal | Power path | Faction | Party role |
|---|---|---|---|---|---|
| | | | | | |

## Numbers

- Bond stages are integers for ordering only.
- No affection points, meters or percentages unless the series shows them in the fiction.

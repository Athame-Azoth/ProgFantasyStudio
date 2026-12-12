---
type: facet-part
status: canon
schema_version: 1
facet_id: progression.tower-climb
facet_part: sheet-fields
---

# Tower climb: sheet fields

## Fields

| Field | Kind | Use |
|---|---|---|
| `realm` | text | Floor band label |
| `realm_tier` | int | Floor band as an integer on the ladder |
| `path` | text | Team position or climber role |
| `organization` | link | Team or climbing group |
| `level` | int | Only if the series shows levels on the page |

## Body tables

Floors cleared:

| Floor | Test | Reward |
|---|---|---|

Team:

| Member | Position |
|---|---|

## Numbers

Floor numbers are in-world facts and may be recorded. Other numbers (levels, stats, rankings) only if the series shows them on the page.

## Proposed for Phase 5

- `floor`: the climber's current floor as an integer (Phase 5 registers).

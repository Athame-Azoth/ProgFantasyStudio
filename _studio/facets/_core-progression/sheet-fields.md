---
type: facet-part
status: canon
schema_version: 1
facet_id: _core-progression
facet_part: sheet-fields
---

# Core progression: sheet fields

## Fields

| Field | Kind | Use |
|---|---|---|
| `realm` | text | Display name of the tier or level band |
| `realm_tier` | int | Ascending tier order; 0 = mortal or unawakened. The query field |
| `realm_stage` | int | Sub-stage within the tier, 1-based |
| `realm_stage_label` | text | Sub-stage label ("Early", "Peak", "Layer 3") |
| `path` | text | Class, pathway, school or archetype |
| `grade` | text | Grade label of an ability, treasure or physique |
| `grade_tier` | int | Integer ordering of grades |
| `power_rating` | int | Author-only meta planning number; never in-world, never shown to characters |

## Body tables

Abilities:

| Ability | Grade | Source | Evolution |
|---|---|---|---|

Resources held:

| Resource | Grade | Quantity (in words) |
|---|---|---|

## Numbers

The core prescribes no numbers. Numeric `stat_*` fields come only from a facet whose fiction shows numbers on the page (for example a status screen); otherwise power is read from tier, stage, grade and path.

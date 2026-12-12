---
type: facet-part
status: canon
schema_version: 1
facet_id: progression.cultivation-realms
facet_part: sheet-fields
---

# Cultivation realms: sheet fields

## Fields

| Field | Kind | Use |
|---|---|---|
| `realm` | text | Display name of the major realm |
| `realm_tier` | int | Ascending realm order; 0 = mortal |
| `realm_stage` | int | Sub-stage within the realm, 1-based |
| `realm_stage_label` | text | Sub-stage label ("Early", "Peak", "Great Perfection") |
| `realm_stage_count` | int | Realm notes: number of sub-stages in the realm |
| `physique` | text | Special physique, if any |
| `bloodline` | text | Bloodline, if any |
| `comprehension` | text | Qualitative comprehension or talent (dao, intent, insight) |
| `grade` | text | Grade label of a technique, treasure or physique |
| `grade_tier` | int | Integer ordering of grades |
| `technique_kind` | text | Technique notes: method, movement, attack, defense, refinement... |
| `organization` | link | Sect membership |

## Body tables

Techniques:

| Technique | Grade | technique_kind | Mastery (in words) |
|---|---|---|---|

Treasures:

| Treasure | Grade | Function |
|---|---|---|

## Numbers

None. Cultivation fiction ranks power by realm, stage and qualitative talent, so this facet defines no `stat_*` fields (Phase 1 D-07).

## Proposed for Phase 5

- `spirit_root`: spirit root type and grade (Phase 5 registers).

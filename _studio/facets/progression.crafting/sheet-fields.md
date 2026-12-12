---
type: facet-part
status: canon
schema_version: 1
facet_id: progression.crafting
facet_part: sheet-fields
---

# Crafting: sheet fields

## Fields

| Field | Kind | Use |
|---|---|---|
| `path` | text | Craft profession |
| `grade` | text | Grade label of a crafted item or of the crafter's top output |
| `grade_tier` | int | Integer ordering of those grades |
| `technique_kind` | text | Craft techniques (refining, forging, inscription) |
| `organization` | link | Guild or association |
| `level` | int | Only if the series shows profession levels on the page |

## Body tables

Professions:

| Profession | Rank | Signature creation |
|---|---|---|

Recipes known:

| Recipe | Grade | Source |
|---|---|---|

## Numbers

Use numbers (profession levels, success rates, quality scores) only if the series shows them on the page. Otherwise keep rank, grade and quality qualitative.

## Proposed for Phase 5

- `profession_rank`: the crafter's association rank label (Phase 5 registers).

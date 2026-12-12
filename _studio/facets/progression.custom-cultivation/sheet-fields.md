---
type: facet-part
status: canon
schema_version: 1
facet_id: progression.custom-cultivation
facet_part: sheet-fields
---

# Custom cultivation: sheet fields

## Fields

| Field | Kind | Use |
|---|---|---|
| `path` | text | The pathway, Path or essence set the character follows |
| `realm` | text | The rung label in the series' vocabulary, including countdown labels such as Sequence 7 |
| `realm_tier` | int | Ascending tier, 1 = entry rung; for countdown ladders apply the mapping rule in conventions |
| `realm_stage_label` | text | Digestion or stage-like state within a rung |
| `comprehension` | text | Qualitative insight into the path; never a number |
| `grade` | text | Grade of an ability, relic or resource in the series' wording |
| `grade_tier` | int | Ascending integer for `grade` so grades sort |

## Body tables

**Abilities**

| Name | Source | Rung gained | Evolution |
|---|---|---|---|

**Path record**

| Rung | Role name | How advanced |
|---|---|---|

## Numbers

None by default. Ranks and roles are labels, so this facet defines no `stat_*` fields (Phase 1 D-07). If the series' fiction shows numbers on the page, pair this facet with `progression.levels-classes` as a secondary axis and take the numbers from there.

## Proposed for Phase 5

- `digestion`: LotM-style acting progress toward the next rung (Phase 5 registers).

---
type: facet
status: canon
schema_version: 1
facet_id: progression.tower-climb
facet_family: progression
display_name: "Tower climb"
checklist_prefix: TC
conflicts_with: []
requires: []
---

# Tower climb

## Summary

A tower, or a descending dungeon, of floors is the ladder, and height is status. Each floor sets a trial with rewards and guardians, and failure has stakes. Climbers are ranked by how high they have reached, administrators run the floors with their own agendas, and the top is the declared ceiling that drives the climb.

## What it adds

- Floors or floor bands as rungs, mapped to `realm_tier` or tied to a personal ladder
- Floor trials, rewards, guardians and failure stakes
- Safe zones and life between floors
- Administrators or gatekeepers with agendas
- Team positions as reader-pickable roles
- The summit as a declared ceiling

## Combines with

- Usually secondary to a personal ladder (the floor is the world or threat axis), but can be primary.
- `progression.levels-classes`: natural; floors gate entry by level.
- `progression.cultivation-realms`: works when floor bands line up with realms; state the rule.
- `progression.dungeon-core`: overlaps on floors. Decide which axis owns floors before writing either ladder.
- `interface.system-ui`: common; floor notices and clear rewards read well as system messages.

## Files

- [[_studio/facets/progression.tower-climb/conventions|conventions]]: load when anchors, ladder shapes or touchstones are needed.
- [[_studio/facets/progression.tower-climb/prompts|prompts]]: load in brainstorms on this area.
- [[_studio/facets/progression.tower-climb/tropes|tropes]]: load in devil's-advocate mode.
- [[_studio/facets/progression.tower-climb/checklist|checklist]]: load for Phase 4 gates.
- [[_studio/facets/progression.tower-climb/sheet-fields|sheet-fields]]: load for Phase 5 sheets.

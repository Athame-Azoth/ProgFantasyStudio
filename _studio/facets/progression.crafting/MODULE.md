---
type: facet
status: canon
schema_version: 1
facet_id: progression.crafting
facet_family: progression
display_name: "Crafting"
checklist_prefix: CF
conflicts_with: []
requires: []
---

# Crafting

## Summary

Crafting professions form a progression ladder: alchemy, smithing, enchanting, runes, cooking and formations. A crafter climbs association ranks and item grades, sourcing materials, mastering recipes and chasing perfect output. Crafting gives readers a non-combat path through the world, with its own risks, rivals and politics.

## What it adds

- Craft professions with a rank ladder and an item-grade ladder mapped to `grade_tier`
- Recipe, material-economy, quality and failure rules
- Guilds or associations that certify ranks and control access
- Economy limits so crafted output does not break scarcity
- A reader-pickable non-combat path toward the ceiling

## Combines with

- Usually secondary. As the primary axis it needs a craft-grade ladder that changes qualitatively at each grade, not only in numbers.
- `progression.cultivation-realms`: natural; alchemy, artifact refining and formations are familiar cultivation crafts, and realm often caps the grade a crafter can make.
- `progression.levels-classes`: natural; professions read as classes with their own levels.
- `progression.dungeon-core`: materials from dungeons feed crafting economies.

## Files

- [[_studio/facets/progression.crafting/conventions|conventions]]: load when anchors, ladder shapes or touchstones are needed.
- [[_studio/facets/progression.crafting/prompts|prompts]]: load in brainstorms on this area.
- [[_studio/facets/progression.crafting/tropes|tropes]]: load in devil's-advocate mode.
- [[_studio/facets/progression.crafting/checklist|checklist]]: load for Phase 4 gates.
- [[_studio/facets/progression.crafting/sheet-fields|sheet-fields]]: load for Phase 5 sheets.

---
type: facet
status: canon
schema_version: 1
facet_id: progression.levels-classes
facet_family: progression
display_name: "Levels and classes"
checklist_prefix: LC
conflicts_with: []
requires: []
---

# Levels and classes

## Summary

Levels and classes is the tabletop and MMORPG-style ladder at the heart of LitRPG. Characters have stats, earn XP to gain levels, hold classes that evolve, and learn skills with their own levels. Items and skills carry rarity or letter grades, and titles, loot, quests and dungeons frame the climb. This is the facet where numbers appear on the page, and only where the fiction shows them.

## What it adds

- A fixed stat list with a scale rule
- Levels, XP sources and caps per tier
- Class structure with evolution thresholds
- Skills, skill levels and fusion or evolution rules
- Rarity or letter-grade ladders mapped to `grade_tier`
- Titles, achievements, loot, quests and dungeons

## Combines with

- **Natural with `interface.system-ui`**: status screens and notifications are the usual way levels reach the page.
- **With `interface.none`**: ask how levels are perceived in-world (status plates, guild cards, appraisal); an in-world status device facet is deferred.
- **Hybrid with `progression.cultivation-realms` or `progression.custom-cultivation`**: set `primary_axis` to the axis that drives `realm_tier` and state the link rule between the two ladders (CP-09).
- **Often paired with `progression.tower-climb` or `progression.dungeon-core`**: floors and dungeons give levels a place to be earned.

## Files

- [[_studio/facets/progression.levels-classes/conventions|conventions]]: load when recognizability anchors, ladder shapes or touchstones are needed
- [[_studio/facets/progression.levels-classes/prompts|prompts]]: load in brainstorms on this area
- [[_studio/facets/progression.levels-classes/tropes|tropes]]: load in devil's-advocate mode
- [[_studio/facets/progression.levels-classes/checklist|checklist]]: load for Phase 4 readiness gates
- [[_studio/facets/progression.levels-classes/sheet-fields|sheet-fields]]: load for Phase 5 character sheets

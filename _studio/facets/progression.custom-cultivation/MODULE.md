---
type: facet
status: canon
schema_version: 1
facet_id: progression.custom-cultivation
facet_family: progression
display_name: "Custom cultivation"
checklist_prefix: CC
conflicts_with: ["progression.cultivation-realms"]
requires: []
---

# Custom cultivation

## Summary

Custom cultivation covers bespoke, non-Chinese progression ladders in the vein of Lord of the Mysteries, Cradle, He Who Fights With Monsters and 1% Lifesteal. It keeps cultivation's structural core: qualitative stages, energy manipulation, technique acquisition, insight- or risk-gated breakthroughs and a resource economy. The series supplies its own vocabulary for rungs, paths and resources. There is no dantian, meridian chart or tribulation unless the author chooses one. Countdown ladders such as Sequence 9 -> 0 still store an ascending `realm_tier`.

## What it adds

- A bespoke rung ladder with ordering cues and a declared ceiling
- Paths (pathways, Paths, essences) as reader-pickable builds
- An advancement method, its gate and its failure mode
- A resource economy that feeds advancement
- The `realm_tier` mapping rule for countdown and material ladders

## Combines with

- **Conflicts with `progression.cultivation-realms`**: two bespoke energy ladders compete for the same role; pick one as the cultivation axis (D-02).
- **Caution with `skin.xianxia`** (not a conflict, never a warning; D-19): a bespoke ladder in a Chinese setting invites xianxia anchors (dantian, tribulation, sect ranks) to bleed in by habit. Check that each anchor is chosen.
- **Natural with `skin.eldritch`**: LotM-like costs, secrecy and loss of control fit an eldritch overlay.
- **Natural with `skin.western-fantasy`**: material ranks and adventuring guilds sit comfortably in a western setting.
- **Natural with `interface.system-ui`**: fits HWFWM-like series where a system box reports rank and abilities.
- **Hybrid with `progression.levels-classes`**: when the fiction shows numbers, add levels as a secondary axis and set `primary_axis`.

## Files

- [[_studio/facets/progression.custom-cultivation/conventions|conventions]]: load when recognizability anchors, ladder shapes or touchstones are needed
- [[_studio/facets/progression.custom-cultivation/prompts|prompts]]: load in brainstorms on this area
- [[_studio/facets/progression.custom-cultivation/tropes|tropes]]: load in devil's-advocate mode
- [[_studio/facets/progression.custom-cultivation/checklist|checklist]]: load for Phase 4 readiness gates
- [[_studio/facets/progression.custom-cultivation/sheet-fields|sheet-fields]]: load for Phase 5 character sheets

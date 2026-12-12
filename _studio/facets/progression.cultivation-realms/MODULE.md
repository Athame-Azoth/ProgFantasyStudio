---
type: facet
status: canon
schema_version: 1
facet_id: progression.cultivation-realms
facet_family: progression
display_name: "Cultivation realms"
checklist_prefix: CR
conflicts_with: ["progression.custom-cultivation"]
requires: []
---

# Cultivation realms

## Summary

Classic xianxia-style cultivation: a chain of named major realms with sub-stages, climbed by refining qi through a dantian and meridians. Talent (spirit roots, physiques, aptitude), graded methods and techniques, bottlenecks, tribulations and the dao axis decide who rises. Resources such as pills, spirit stones and inheritances are graded and contested, and sects, clans and rogue cultivators fight over them. Readers recognize the shape at once, so the work lies in making each realm change something and keeping the economy scarce.

## What it adds

- Named major realms and a sub-stage scheme, mapped to `realm_tier` and `realm_stage`
- Energy, affinities and the dantian and meridian body model
- Talent, method and technique grades (Heaven/Earth/Mystic/Yellow and similar)
- Bottlenecks, qi deviation and tribulations
- The dao, intent, laws and domains axis
- Graded resources, sect hierarchy, rogue cultivators and lifespan by realm
- The CR checklist and qualitative sheet fields (no `stat_*`)

## Combines with

- **Conflict: `progression.custom-cultivation`**: two bespoke energy ladders compete for the same role; pick one. Custom cultivation deliberately keeps xianxia anchors out (D-02), so declaring both blurs which ladder is real.
- **Natural: `skin.xianxia`**: the native setting for this ladder.
- **Western blend: `skin.western-fantasy`**: realms and laws under a western skin, Coiling Dragon-style; rename realms and resources to fit.
- **Hybrid: `interface.system-ui` or `progression.levels-classes`**: a cultivation-plus-system hybrid needs `primary_axis` set and a written link rule between the axes (CP-09), such as a level cap that gates breakthrough.
- **Natural: `progression.crafting`**: alchemy, formations and artifact refining as a profession axis feeding the realms.

## Files

- [[_studio/facets/progression.cultivation-realms/conventions|conventions]]: load when recognizability anchors, realm chains or touchstones are needed.
- [[_studio/facets/progression.cultivation-realms/prompts|prompts]]: load in brainstorms on realms, qi, talent, sects or resources.
- [[_studio/facets/progression.cultivation-realms/tropes|tropes]]: load in devil's-advocate mode.
- [[_studio/facets/progression.cultivation-realms/checklist|checklist]]: load for Phase 4 readiness gates.
- [[_studio/facets/progression.cultivation-realms/sheet-fields|sheet-fields]]: load for Phase 5 character sheets.

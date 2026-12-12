---
type: facet
status: canon
schema_version: 1
facet_id: _core-progression
facet_family: core
display_name: "Core progression"
checklist_prefix: CP
conflicts_with: []
requires: []
---

# Core progression

## Summary

The shared progression vocabulary every series uses: ladder, tiers, bottlenecks, axes, abilities, resources, costs, the ceiling and reader-pickable paths. It is implicit for every series and is never listed in the STATE `facets` list. Every progression facet maps its genre names onto these terms, so `realm_tier` means the same thing everywhere. It carries principle 1 (the setting keeps giving new highs to reach for) and principle 6 (the world is reader-playable, not built only around the MC).

## What it adds

- One vocabulary for ladders, tiers (`realm_tier`, 0 = mortal or unawakened, ascending), sub-stages, gates and breakthroughs
- Primary and secondary axes, so mixed systems stay legible
- Abilities, resources, costs and risks as named design areas
- A declared ceiling and a cross-tier combat rule
- Reader-pickable paths and a non-MC apex as readiness items
- The CP checklist, which applies to every series

## Combines with

- **Every facet**: the core sits under all of them; no conflicts.
- **Mixed progression facets**: `primary_axis` names the facet that drives `realm_tier`; the others are secondary axes (D-01). CP-09 asks for the written link rule between them.
- **`interface.system-ui` and `interface.none`**: the interface decides how CP-11 (perceiving progress) is answered, not whether the ladder exists.

## Files

- [[_studio/facets/_core-progression/conventions|conventions]]: load when the shared terms, ladder shapes or touchstones are needed.
- [[_studio/facets/_core-progression/prompts|prompts]]: load in brainstorms on the ladder, ceiling, costs or paths.
- [[_studio/facets/_core-progression/tropes|tropes]]: load in devil's-advocate mode.
- [[_studio/facets/_core-progression/checklist|checklist]]: load for Phase 4 readiness gates.
- [[_studio/facets/_core-progression/sheet-fields|sheet-fields]]: load for Phase 5 character sheets.

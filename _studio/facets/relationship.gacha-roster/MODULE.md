---
type: facet
status: canon
schema_version: 1
facet_id: relationship.gacha-roster
facet_family: relationship
display_name: "Gacha roster"
checklist_prefix: GR
conflicts_with: []
requires: []
---

# Gacha roster

## Summary

The cast is a collectible roster of units, each with a rarity, an element, a role and a story of its own. Summoning is diegetic and has a cost; duplicates, limit breaks and ascension change what a unit can do. Bond levels unlock per-unit stories, so each focus unit can carry a mini-route with its own climax. Romance routes are optional. Declare it beside `relationship.harem` or `relationship.none` so the romance expectation is explicit. Rarity sets where a unit starts and stays separate from personal progression.

## What it adds

- A rarity ladder mapped to `grade_tier`, kept apart from the protagonist's progression
- Diegetic summoning, banners and summon costs
- Duplicate, limit break and ascension rules
- Per-unit bond levels and bond stories (routes)
- Team-size limits, synergies and roster focus checks against sprawl

## Combines with

- **Do not declare it alone.** The roster is a collection mechanic, not a romance statement, and readers usually want the romance expectation laid out at the start. Pair it with `relationship.harem` (roster-as-harem, as in Rance) or `relationship.none` (companions flirt but no romance is consummated, as in Fate/Grand Order). A future `relationship.noharem` facet (deferred) will also combine with it.
- **May be declared with `relationship.harem`** (D-18): decide which heroines are roster units and how roster bond levels map onto harem bond stages.
- **May be declared with `relationship.none`** (author decision 2026-12-12): bond levels unlock unit stories, but no romance is consummated.
- **`progression.levels-classes` and `interface.system-ui`**: natural pairing; summons, rarity and bond levels read as System events.
- **`progression.cultivation-realms` or contract and bound-spirit systems**: these make summoning diegetic (spirit contracts, beast taming, heroic souls).

## Files

- [[_studio/facets/relationship.gacha-roster/conventions|conventions]]: load when designing the roster, rarity or summoning
- [[_studio/facets/relationship.gacha-roster/checklist|checklist]]: load for readiness checks (Phase 4 gates)
- [[_studio/facets/relationship.gacha-roster/sheet-fields|sheet-fields]]: load when statting a unit
- [[_studio/facets/relationship.gacha-roster/tropes|tropes]]: load when brainstorming unit arcs or banner events
- [[_studio/facets/relationship.gacha-roster/prompts|prompts]]: load for brainstorms and unit interviews

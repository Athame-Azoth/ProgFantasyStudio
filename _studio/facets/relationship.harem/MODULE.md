---
type: facet
status: canon
schema_version: 1
facet_id: relationship.harem
facet_family: relationship
display_name: "Harem"
checklist_prefix: HM
conflicts_with: ["relationship.none"]
requires: []
---

# Harem

## Summary

The plot can be structured around each heroine meeting and bonding with the MMC (principle 7). Each heroine is a distinct, statted person with her own want, wound, goal, faction and progression path, and she keeps her agency after the bond forms. Heroines enter on a staggered schedule, each runs her own bonding arc up a shared bond-stage ladder, and the group relates internally, not only through the MMC. Heat and heroine pacing live in STATE (`heat`, `heroine_pacing`) and are set with `/pfs:promote --direct set composition`.

## What it adds

- A default five-stage bond ladder (Meet to Commitment) mapped to `bond_stage_rank`
- Heroine roster conventions: anchor heroine, staggered introductions, group integration
- A distinctness matrix and check against interchangeable heroines
- Progression coupling options (party roles, dual cultivation, contracts, shared skills)
- Audition-ready interview questions

## Combines with

- **Conflicts with `relationship.none`**: a declared non-structure contradicts a harem structure.
- **May be declared with `relationship.gacha-roster`** (D-18): for example a harem MMC who also collects a roster. Decide which heroines are roster units and whether roster bond levels map onto the harem bond stages.
- **Every progression facet**: the harem layer sits on any progression engine.
- **`progression.cultivation-realms` and `progression.levels-classes`**: progression coupling (dual cultivation, party roles, contracts) is the natural link.

## Files

- [[_studio/facets/relationship.harem/conventions|conventions]]: load when designing the roster or the bond ladder
- [[_studio/facets/relationship.harem/checklist|checklist]]: load for readiness checks (Phase 4 gates)
- [[_studio/facets/relationship.harem/sheet-fields|sheet-fields]]: load when statting a heroine
- [[_studio/facets/relationship.harem/tropes|tropes]]: load when brainstorming heroine arcs
- [[_studio/facets/relationship.harem/prompts|prompts]]: load for brainstorms, interviews and heroine auditions

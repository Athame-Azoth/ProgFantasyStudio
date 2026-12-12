---
type: decision
status: canon
schema_version: 1
series: uat-tone-a
decision_id: D-0002
outcome: accepted
session_date: 2026-12-12
area: composition
affects: ["[[series/uat-tone-a/STATE|STATE]]"]
sources: ["[[uat-tone-a-D-0001-series-composition]]"]
---
# D-0002: Set composition (drop custom-cultivation)

## Proposal

Author: "--direct set composition facets=progression.cultivation-realms,interface.none,relationship.none,skin.xianxia"

## Decision

Accepted as a direct edit. Author confirmed: "Yes"

## Rationale

Removes progression.custom-cultivation, which D-0001 kept over a conflict warning. The composition check on the new values returns OK, and a single cultivation ladder remains.

## Consequences

- Facets: progression.cultivation-realms, interface.none, relationship.none, skin.xianxia. Tone and primary axis unchanged.
- The D-0001 link rule between the two ladders is dropped; Tweaks: none.
- The D-0001 conflict override no longer applies (resolved). D-0001 stays canon for the rest of the composition.

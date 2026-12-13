---
type: decision
status: canon
schema_version: 1
series: uat-cast
decision_id: "D-0001"
outcome: accepted
session_date: 2026-12-12
area: composition
affects: ["[[series/uat-cast/STATE|STATE]]"]
---
# D-0001: Series composition

## Proposal

Facets `progression.cultivation-realms`, `interface.none`, `relationship.harem`, `skin.xianxia`; tone `chuunibyou`; primary axis `progression.cultivation-realms`.

## Decision

Accepted. The author gave `facets=progression.cultivation-realms,interface.none,relationship.harem,skin.xianxia tone=chuunibyou` and, on where to apply it, chose "Option 1" (create `uat-cast` with this composition).

## Rationale

Test series for the cast workflows. The composition check returned OK.

## Consequences

- `realm_tier` follows cultivation realms.
- Heat stays unset until Phase 6.

---
type: decision
status: canon
schema_version: 1
series: uat-tone-a
decision_id: D-0001
outcome: accepted
session_date: 2026-12-12
area: composition
affects: ["[[series/uat-tone-a/STATE|STATE]]"]
---
# D-0001: Series composition

## Proposal

Composition set at series creation: progression.cultivation-realms, progression.custom-cultivation, interface.none, relationship.none, skin.xianxia; tone chuunibyou. The check warned that the two cultivation ladders conflict (both compete for the cultivation-axis role) and asked for a primary axis.

## Decision

Accepted. Author: "Add facet progression.custom-cultivation", then "Keep both as an override", then "Primary is cultivation-realms, link rule accepted".

## Rationale

The author keeps both ladders, with cultivation-realms as the primary axis driving `realm_tier` and custom-cultivation as a secondary path joined by a written link rule (CP-09).

## Consequences

- Primary axis: progression.cultivation-realms.
- Link rule: custom-cultivation is a rare secondary path whose ranks map onto realms (rank N counts as realm N for breakthrough and tribulation purposes) but grows by its own fuel and methods.
- Override: WARN conflict progression.cultivation-realms x progression.custom-cultivation

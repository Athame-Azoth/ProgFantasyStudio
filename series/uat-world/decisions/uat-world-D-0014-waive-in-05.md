---
type: decision
status: canon
schema_version: 1
series: uat-world
decision_id: "D-0014"
outcome: accepted
session_date: 2026-12-12
area: gates
affects: ["[[series/uat-world/STATE|STATE]]"]
---
# D-0014: Waive IN-05

## Proposal

The author asked: "--direct waive SX-06 testing waivers". SX-06 was already covered by D-0002, so Claude offered IN-05 instead. IN-05 reads: "With a levels-classes facet, the diegetic measurement (status plates, guild cards, telemetry) is defined."

## Decision

Accepted. The author said: "Waive IN-05 instead." and "Yes." The stated reason is "testing waivers".

## Rationale

IN-05 applies only when a levels-classes facet is declared. Under D-0001 the series has `progression.cultivation-realms` and no levels-classes facet, so the item does not apply.

## Consequences

- STATE `gate_waived` gains IN-05, and G2 counts it as resolved (waived).
- If a levels-classes facet is ever added, unwaive IN-05 (`/pfs:promote --direct unwaive IN-05`).

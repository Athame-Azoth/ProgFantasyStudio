---
type: decision
status: canon
schema_version: 1
series: uat-world
decision_id: "D-0015"
outcome: accepted
session_date: 2026-12-12
area: gates
affects: ["[[series/uat-world/STATE|STATE]]"]
---
# D-0015: Override gate G1

## Proposal

The author asked: "--direct pass gate G1". G1 World was at 4/26 resolved (4 covered, 0 waived), below 100%, so it could not pass. Claude offered three choices: fill the gaps, waive items, or override.

## Decision

Accepted as an override. The author said: "Override" and "Testing gate override".

## Rationale

The author chose to proceed below 100% to test the gate-override path. Planning work that checks G1 will treat it as overridden rather than refusing.

## Consequences

- G1 is overridden at 4/26 resolved. Covered: CW-01, CW-02, CW-03, SX-06.
- Still MISSING (reported by /pfs:status):
  - geography: CW-04, CW-05, CW-06
  - history: CW-07, CW-08
  - factions: CW-09, CW-10, CW-11
  - economy: CW-12, CW-13
  - calendar: CW-14, CW-15
  - naming: CW-16, CW-17
  - facets: CR-11, CR-12, IN-06, SX-01, SX-02, SX-03, SX-04, SX-05

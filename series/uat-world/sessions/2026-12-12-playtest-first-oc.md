---
type: session
status: draft
schema_version: 1
series: uat-world
mode: playtest
session_date: 2026-12-12
---
# Playtest: first OC

## Goal

Roll up a reader's OC from canon only, to find gaps and dominant options. The only canon so far is the core fantasy ([[core-fantasy-silent-ledger]], D-0002).

## Log

- Override (playtest readiness): "Override, playtest". CP-01, CP-07 and CP-13 are MISSING.
- Turn 1: Claude asked for the reader persona.
- Persona: "A mortal girl from a dying vein-town." Enjoys: "Combat". Wins by: "Knowledge".
- Step 1 (origin): canon supports the origin in general (D-0002: mortal towns grow around veins and die with them), but there are no location notes, so the town has no name, region or neighbours.
- Gap: origin - no location notes; no starting place a character could come from (CW-06 missing).
- Step 1 choice offered from canon: does she have a spirit root? D-0002 says "anyone with a spirit root" can climb, but spirit roots are not defined (CR-05 missing).
- Author chose: "She has a root". Its grade and affinity cannot be set, because there is no talent canon.
- Step 2 (path): there are no system notes with `area: paths` and no canon faction notes (the factions P1-P4 are parked as D-0010 to D-0013). The only canon routes are the three named in D-0002: through a sect, by theft, or by finding a vein no one holds yet.
- Gap: path - no path notes; the three D-0002 routes are named but have no rules, costs or progression (CP-13 missing).
- Gap: faction - no canon factions, so no sect can be joined and no join terms exist (CW-09, CW-11 missing).
- Author chose: "Theft".
- Step 3 (faction): theft is a non-sect route, and canon has no faction a thief could join (no thieves' network, no fence, no patron).
- Gap: faction - nothing for a non-sect path to join or lean on (CR-13 missing).
- Step 4 (starting resources): there are no item or resource notes. Canon says only that qi is drawn from veins.
- Gap: resources - what a thief can steal (raw qi, methods, pills, a vein's yield) and what it is worth are undefined (CP-06, CR-10 missing).
- Step 5 (first advancement): there is no ladder, so there is no first realm to break into and no cost to pay.
- Gap: first advancement - no ladder, no first breakthrough, no abilities (CP-01, CP-07 missing).
- No dominance found: no path has rules yet, so none can dominate.
- Persona fit: combat and knowledge fit theft well in principle, but no canon rewards knowledge yet.

## Playtest OC

| Field | Value |
|---|---|
| Concept | Mortal girl from a dying vein-town |
| Enjoys | Combat |
| Wins by | Knowledge |
| Origin | An unnamed vein-town whose vein is failing (no location canon) |
| Spirit root | Yes; grade and affinity undefined (no talent canon) |
| Path | Theft (a D-0002 route; no rules in canon) |
| Faction | None (no canon faction for a non-sect path) |
| Realm / `realm_tier` | Mortal / 0 (by the core-progression convention that 0 = mortal; no ladder canon) |
| Techniques | none |
| Resources | none |

## Proposals

### P1: A named starting vein-town
Ruling: open
Covers: CW-06
Gap fix: the geography stage names at least one dying vein-town as a canonical starting place, with the vein's state, who holds it, and where its people go when it fails.

### P2: The three D-0002 routes become path notes
Ruling: open
Covers: CP-13
Gap fix: the system paths stage writes sect, theft and vein-seeking as reader-pickable paths, each with its entry, cost and how it climbs toward the ceiling. Add at least one more path so the total reaches the 4-5 that CP-13 asks for.

### P3: Resume factions with join terms
Ruling: open
Covers: CW-11
Gap fix: when the factions stage resumes (the shapes are parked as D-0010 to D-0013), each major faction states how a rooted mortal from a dying town gets in, and what it costs her.

### P4: A viable rogue path for thieves
Ruling: open
Covers: CR-13
Gap fix: canon gives a non-sect thief something to stand on, such as a fence, a black market for stolen qi or methods, or a loose network of rogues, so the theft path can be lived without a sect.

### P5: What can be stolen, and what it is worth
Ruling: open
Covers: CP-06, CR-10
Gap fix: the system resources stage lists the stealable resources (vein qi, methods, pills, vein yield) by grade and rarity, including which of them a low-tier thief can actually take.

### P6: Theft runs on knowledge
Ruling: open
Suggestion, not a gap fix: taking qi or a method requires understanding its structure, so knowledge is the thief's real weapon, and combat is how she survives being caught. Gives the knowledge persona a mechanical payoff; test it in the paths stage.

### P7: Ceiling and ladder before the next playtest
Ruling: open
Process proposal: run `/pfs:worldbuild system` (ceiling, then ladder) before rolling the next OC, so steps 4-5 have canon (CP-01, CP-07). There is no Covers line, because the stage covers the items, not this note.

## Outcomes

- Checkpoint 2026-12-12: 7 open proposals; next: system ceiling (then ladder), or geography.
- Closed 2026-12-12: the author moved to a playability review ("could a reader play this?").

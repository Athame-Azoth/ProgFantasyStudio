---
type: facet-part
status: canon
schema_version: 1
facet_id: relationship.harem
facet_part: conventions
---

# Harem: conventions

## Recognizability anchors

- **Distinct heroines.** Each heroine has her own archetype and story function: a combat role, a faction tie, an emotional need and a progression path in the series system.
- **Staggered introductions.** Heroines enter one at a time across the arc, with an early anchor heroine who sets the baseline the others are measured against.
- **A bonding arc per heroine.** Each heroine gets her own run of meeting, testing, crisis and commitment, so the plot can be structured around these arcs (principle 7).
- **Group integration.** Heroines relate to each other (rivalry, friendship, mentorship, alliance), not only to the MMC.
- **Progression coupling.** Bonds feed power: party roles, dual cultivation, contracts, shared skills or pooled resources.
- **Post-bond agency.** A bonded heroine keeps her own goals, faction obligations and growth.

## Ladder shapes

The default bond-stage ladder, renamable per series, maps each stage to `bond_stage_rank`:

- 1 Meet: first contact; she has her own reason to be there.
- 2 Friction or test: the two clash, compete or test each other.
- 3 Shared crisis: a threat forces them to rely on each other.
- 4 Vulnerability reveal: she shows her wound, or he shows his.
- 5 Commitment and acceptance into the group: she chooses the bond, and the existing heroines accept her (or the friction of not accepting her becomes a plot line).

A series may add, merge or rename stages. Keep the integers in order and never reuse a rank.

## Naming conventions

- Personality archetypes readers know: tsundere, kuudere, dandere, yandere, genki, onee-san, ojou-sama.
- Role archetypes: rival, healer, mage, warrior, noble, monster girl.
- Use both as starting points, never as the whole character. Pair an archetype with a want, wound and goal that the archetype alone would not predict.
- Bond stage labels may take in-world names (vows, contract grades, sect titles) as long as the ladder order stays clear.

## Touchstones

- **Arifureta** (Ryo Shirakome, light novel): heroines with distinct roles join the party one at a time, each tied to a combat function. Take: staggered joins, each with a clear combat role (MEDIUM confidence).
- **Blue Core** (InadvisablyCompelled, web serial): Western HaremLit-adjacent dungeon core story where the relationship structure sits inside a progression engine. Take: relationships that run on and feed the progression system (MEDIUM confidence).
- **Bruce Sentar** (Western HaremLit author): a touchstone for the Western Men's Adventure harem shape, named by the author in UAT. Take: read his work for how a Western HaremLit series paces heroine joins alongside progression.
- **Virgil Knightley** (Western HaremLit author): a second Western touchstone named by the author in UAT. Take: as above; compare the two for range within the subgenre.

## Pitfalls

- **Interchangeable heroines (B6).** Two heroines who share voice, goal, power path, faction and party role read as one character twice. Run the distinctness matrix in `sheet-fields`.
- **Agency loss after bonding.** A heroine who stops wanting anything once she commits becomes furniture.
- **Identical introductions.** Every heroine met in the same kind of rescue scene flattens the roster.
- **The MMC as the only reason she exists.** If a heroine has no faction, goal or past apart from him, she cannot carry her own arc.

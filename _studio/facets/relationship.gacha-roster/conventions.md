---
type: facet-part
status: canon
schema_version: 1
facet_id: relationship.gacha-roster
facet_part: conventions
---

# Gacha roster: conventions

## Recognizability anchors

- **Roster units with rarity.** Units carry a rarity grade readers know from gacha games: 3 to 5 stars, or R, SR, SSR.
- **Element and role.** Each unit has an element and a role or class that decides where it fits on a team.
- **Diegetic summoning.** Summons and banners exist in the world: summoning circles, contracts, heroic spirits answering a call, a shrine that pulls from other worlds. A summon has a cost.
- **Duplicates, limit break, ascension.** Pulling or binding the same unit again, breaking a cap, or ascending through stages changes what a unit can do.
- **Bond levels and routes.** Bond or affection levels unlock per-unit stories; each unit can carry a mini-route of its own. Romance routes are optional.
- **Team limits and synergies.** A fixed team size forces choices; element and role synergies reward composition.
- **Collection pressure.** The roster grows, and the story has to decide whom it follows.

## Ladder shapes

- **Rarity ladder.** Unit rarity maps to `grade_tier`, with the rarity label in `grade`. Keep it separate from personal progression: rarity says where a unit starts, not how far it can grow.
- **Bond levels.** Per-unit integers in `bond_stage_rank`, with labels in `bond_stage`. If the series also declares `relationship.harem`, decide whether roster bond levels map onto the harem bond stages. With `relationship.none`, bond levels unlock unit stories without a romance payoff.
- **Ascension stages.** Per-unit stages that change form, kit or cap. Record them in the unit's body table.

## Naming conventions

- Unit classes as recognizable roles: Saber, Archer, Caster style class names, or role names such as Vanguard, Guard, Medic, Sniper, Support.
- Rarity words are fixed per series and never change mid-story (stars, letter grades, or an in-world ranking such as heroic, legendary, mythic).
- Elements use a short fixed list so team synergies stay readable.

## Touchstones

- **Fate/Grand Order** (game): servant classes, Noble Phantasms, bond levels and interlude stories per servant. Take: each unit as a mini-route with its own climax. Companions flirt, but no romance is consummated: pairs with `relationship.none`.
- **Genshin Impact** (game): elements with reactions, constellations unlocked from duplicates, character story quests. Take: duplicates as qualitative upgrades, not only bigger numbers.
- **Blue Archive** (game): students grouped by school factions, each with bond stories. Take: factions as roster groupings that carry their own politics.
- **Arknights** (game): operator classes with clear jobs on a team. Take: role clarity in team building.
- **Rance** (game series): the roster is a harem. Take: roster-as-harem; pairs with `relationship.harem`.

## Pitfalls

- **Roster sprawl.** Dozens of units with no focus; nobody gets an arc.
- **Rarity dictates worth.** Low-rarity units with no story and no use make the roster a price list.
- **Summon luck as the only progression.** If pulling is the only way to grow, the protagonist stops earning anything.
- **Units with no agency.** A unit that exists only to be collected cannot carry a scene.

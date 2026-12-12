---
type: facet-part
status: canon
schema_version: 1
facet_id: _core-progression
facet_part: conventions
---

# Core progression: conventions

The shared vocabulary every progression facet maps onto. Facets add genre names; these terms stay the same.

## Recognizability anchors

- **Ladder**: the ordered set of power tiers a character climbs. One ladder is the primary axis; it drives `realm_tier`.
- **Tier**: one rung of the ladder. Stored as the integer `realm_tier`: 0 = mortal or unawakened, ascending as power rises. The display name lives in `realm`.
- **Sub-stage**: a step inside a tier (Early/Middle/Late/Peak, numbered layers, levels inside a class tier). Stored in `realm_stage` and `realm_stage_label`.
- **Bottleneck or gate**: what blocks the move to the next tier (insight, a resource, a trial, a level cap, a quest) and what clears it.
- **Breakthrough**: the act of crossing a gate. It is an event with a cost and a risk, not a number ticking over.
- **Primary axis**: the one vertical ladder that defines who outranks whom. When facets mix, `primary_axis` names it.
- **Secondary (horizontal) axes**: growth that does not raise the tier: insight or dao, professions, reputation, bloodline, items, allies. Each must change something the reader can see.
- **Attributes**: the traits that describe a body or mind (strength, perception, talent). They may be numeric on the page or narrative-only.
- **Abilities**: techniques, skills or spells. Each has a grade, a source (taught, found, earned, inherited, bought) and a way to evolve.
- **Resources**: currencies and consumables that feed advancement, each with a rarity that rises by tier.
- **Costs and risks**: what advancing takes and what failing does (time, resources, injury, madness, lifespan, social price).
- **Ceiling**: the known peak of the ladder. The genre usually shows it early; what lies beyond is hidden or revealed later.
- **Paths**: distinct routes up the ladder (classes, pathways, schools, daos). A reader-playable world offers 4-5 or more, each viable toward the ceiling.
- **Interface**: how a character perceives their own progress (a status screen, a sect assessment, a felt shift, an outside appraisal).
- **Cross-tier combat rule**: when a lower tier can beat a higher one, how often, and at what cost.

## Ladder shapes

- **Named realm chain with sub-stages**: cultivation's default. Each realm has a name; sub-stages sit inside it.
- **Numbered levels with class tiers**: LitRPG's default. Levels are the fine grain; class evolutions or tier thresholds are the coarse grain.
- **Countdown sequence**: the label falls as power rises (Lord of the Mysteries, Sequence 9 -> 0). Keep the label in `realm` and map so `realm_tier` still ascends (the entry rung is tier 1).
- **Metal or material ranks**: Cradle's Copper, Iron, Jade and onward; He Who Fights With Monsters' Iron, Bronze, Silver, Gold, Diamond.
- **Letter grades**: F -> S and beyond (Solo Leveling hunter ranks, Primal Hunter item and skill rarity).
- **Floors**: the tower or dungeon floor is the ladder (Dungeon Crawler Carl, tower-climb stories).

## Naming conventions

- Tier names read instantly as ordered: metals by value, letters by grade, numbers by count, realms by a recognizable chain.
- Labels go in `realm`; order goes in `realm_tier`. Never sort by the label.
- One vocabulary per ladder. Do not mix metals and letters on the same axis.
- Secondary axes get their own vocabulary so they never read as the primary ladder.

## Touchstones

- **Cradle** (Will Wight): the ceiling (Monarchs) is shown early, and each rank is a clear qualitative jump in what a sacred artist can do. Take: show the apex in book one and make every rank change the scale of the fight.
- **Lord of the Mysteries** (Cuttlefish That Loves Diving, web novel): an inverted countdown label, with pathways as distinct pickable routes that each have their own rungs. Take: paths as real reader choices, and a ladder whose direction is stated up front.
- **Primal Hunter** (Zogarth): separate race, class and profession axes that grow at their own pace. Take: secondary axes that change what the character can do, not only how hard they hit.
- **Reverend Insanity** (Gu Zhen Ren, web novel): aptitude fixes early potential and every gain has a price. Take: costs on every advancement and a world that does not bend toward the protagonist.
- **Dungeon Crawler Carl** (Matt Dinniman): floors are both the ladder and the timer. Take: a ladder that applies pressure, not only reward.

## Pitfalls

- **Blown ceiling and power creep (B1)**: the ladder keeps extending because the story ran out of highs. Fix the ceiling first.
- **World built only for the MC (B2)**: strong NPCs exist only to be surpassed. Give the apex and the paths to people who are not the MC.
- **Unrecognizable system (B3)**: readers cannot tell who outranks whom. Keep a familiar ladder shape and state the order.
- **Realm inflation (B5)**: too many tiers and stages, so each one means nothing. Every tier must change something qualitatively.
- **Strength solves everything**: every conflict ends with a breakthrough. Keep conflicts that power cannot settle.
- **Numbers without a scale rule**: stats that appear with no sense of what a point is worth. Numbers only where the fiction shows them, with a stated scale.

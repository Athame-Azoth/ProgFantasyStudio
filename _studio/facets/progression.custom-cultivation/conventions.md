---
type: facet-part
status: canon
schema_version: 1
facet_id: progression.custom-cultivation
facet_part: conventions
---

# Custom cultivation: conventions

## Recognizability anchors

Custom cultivation keeps cultivation's structural core while replacing its vocabulary. Readers recognize it by these anchors:

- **Qualitative stages.** Each rung is a real change in what the character is, not a bigger number.
- **Energy manipulation.** Some energy, essence, madra, spirituality or substance is gathered, refined and spent.
- **Technique acquisition.** Abilities come from manuals, potions, essences, mentors or insight, and are tied to the rung.
- **Gated breakthroughs.** Advancement is gated by insight, risk or both, never by time alone.
- **Resource economy.** Ingredients, elixirs, cores, stones or relics feed advancement and are worth fighting over.
- **Paths as reader-pickable builds.** Pathways, Paths or essence sets that a reader could choose between for their own character.
- **A named role or identity per rung.** Each rung has a name that tells the reader what the character has become.
- **A declared ceiling, shown early.** The reader sees someone at or near the top before the protagonist gets close.
- **A failure mode of advancement.** Advancing wrongly costs something: loss of control, crippling, corruption.

There is no dantian, meridian chart or heavenly tribulation unless the author chooses one deliberately.

## Ladder shapes

- **Countdown sequences.** Lord of the Mysteries style: Sequence 9 is the lowest rung and Sequence 0 the highest. The label counts down while power goes up.
- **Metal or material ranks.** Cradle (Copper, Iron, Jade, gold ranks) and He Who Fights With Monsters (Iron, Bronze, Silver, Gold, Diamond). The material itself signals the order.
- **Star-vessel or rank-capped ladders.** 1% Lifesteal style: stars are vessels in the soul, not just a threat grade. Filling a star lifts the user to the next tier, and a new star must then be grown and filled (a two-star rank means one star filled and a second grown). A rank cap or ascension limit bounds the climb.

**Mapping rule.** `realm_tier` always ascends: tier 1 is the entry rung and higher tiers are stronger. A countdown label never goes into `realm_tier`. It lives in `realm` or `realm_stage_label`. For a 10-rung countdown ladder, `realm_tier = 10 - sequence`, so Sequence 9 is tier 1 and Sequence 0 is tier 10. State the rule for the series in its system note so queries and sorts stay correct.

## Naming conventions

- One vocabulary per ladder. Do not mix metals with numbers with titles on the same axis.
- Rung names must read instantly as ordered: metals, numbers, ranked titles, or a sequence the reader learns once.
- Path names signal the build: a reader should guess roughly what a path does from its name.
- Role names per rung (Seer, Clown, Magician) carry flavour; the rung number or material carries order.

## Touchstones

- **Lord of the Mysteries** (Cuttlefish That Loves Diving, web novel): 22 pathways, each running from Sequence 9 (lowest) to Sequence 0 (highest, a true god); Sequences 4 to 1 are demigods (4 and 3 Saints, 2 and 1 Angels); a Beyonder advances by drinking a potion and digesting it through the acting method, living the potion's role; loss of control is the failure mode and grows worse at Saint level; neighbouring pathways can substitute for one another at high Sequences. Take: pathway as path, Sequence as realm, potion ingredients as the resource economy, acting as an insight-gated bottleneck, secrecy, and a named role per rung.
- **Cradle** (Will Wight): Foundation, Copper, Iron, Jade, Lowgold, Highgold, Truegold, Underlord, Overlord, Archlord, then Sage (Icon) and Herald (body-spirit unification) as two routes to Monarch; Paths built on madra aspects, cores, Remnants and Path manuals. Take: material rank names that read instantly as a ladder, each rank a clear qualitative jump, Paths as builds, and the ceiling shown early. (MEDIUM confidence: sources partly disagree on the top ranks.)
- **He Who Fights With Monsters** (Shirtaloon): ranks Iron, Bronze, Silver, Gold and Diamond above normal; three essences combine into a confluence essence; awakening stones unlock essence abilities; large gaps between ranks; a system-like interface. Take: combinatorial builds as a path generator and legible rank gaps.
- **1% Lifesteal** (Robert Blaise, Royal Road): a signature talent, healing by a fraction of damage dealt, sits inside an equip-slot system (ethershells) that also holds other abilities, including tempering techniques that grow the body; a companion (Bloodshed) that many of his abilities draw on; stars as soul vessels that raise the user a tier when filled; an affinity cap at ascension; a rank ceiling. Take: a signature mechanic extended by slotted techniques and a bonded companion, with a ladder the reader can count in filled and grown stars.

## Pitfalls

- **Ladder inversion.** Writing `realm_tier: 9` for Sequence 9 makes the weakest rung sort as one of the strongest. Apply the mapping rule above.
- **Xianxia anchors bleeding in.** Dantian, tribulation, sect ranks and Core Formation creep in by habit, especially when the series also uses `skin.xianxia` (D-19). Check each anchor is a choice.
- **Opaque vocabulary.** A bespoke ladder so original that readers cannot rank it (Pitfall B3). Give every rung an ordering cue.
- **Converging paths.** Paths that all lead to one optimal build stop being builds. Each path needs a distinct strength and a distinct cost.

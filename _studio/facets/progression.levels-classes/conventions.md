---
type: facet-part
status: canon
schema_version: 1
facet_id: progression.levels-classes
facet_part: conventions
---

# Levels and classes: conventions

## Recognizability anchors

LitRPG readers expect the furniture of tabletop RPGs and MMORPGs. Keep most of these, renamed only where the series has a reason:

- **Stats.** A fixed list drawn from the familiar set: STR, AGI or DEX, END or CON, INT, WIS, VIT, PER, LUCK, in series-chosen variants.
- **Levels and XP.** A level number that rises as experience is earned from kills, quests, crafting or discovery.
- **Classes.** Base classes that evolve into advanced and then prestige or unique classes at threshold levels.
- **Skills.** Active and passive skills, each with its own skill level, plus fusion or evolution rules.
- **Rarity ladder.** Common, Uncommon, Rare, Epic, Legendary, then Mythic or Divine; the MMO colour code (white, green, blue, purple, orange) is a familiar shorthand.
- **Letter ranks.** F up to S, sometimes SS and SSS; Solo Leveling's E to S hunter ranks are the touchstone.
- **Titles and achievements.** Earned labels that grant bonuses or social standing.
- **Loot.** Drops, chests and rewards with rarity attached.
- **Quests.** Tasks issued by the system, a guild or a patron, with rewards and sometimes penalties.
- **Dungeons and instances.** Bounded spaces, gates or floors where the system's rules are most visible.

## Ladder shapes

- **Flat level count with class evolutions.** One level number; the class evolves at set levels.
- **Separate tracks.** Race, class and profession each level independently, so a character grows sideways as well as up.
- **Letter-grade tiers that bundle levels.** F-grade, E-grade and so on, each covering a band of levels, with a qualitative jump at each grade boundary. Map the grade band to `realm_tier`.

## Naming conventions

- Bracketed class and skill names (`[Blade Dancer]`, `[Mana Bolt]`) are a recognizable convention; pick one bracket style per series and keep it.
- Fix the rarity words per series and never mix two rarity ladders.
- Fix the stat abbreviations per series; a stat never changes name mid-series without an in-world reason.

## Touchstones

- **Primal Hunter** (Zogarth): separate race, class and profession levels and F-to-S grade tiers. Take: parallel tracks as sideways growth.
- **Dungeon Crawler Carl** (Matt Dinniman): floors, achievements and loot boxes delivered by a showman system. Take: rewards as spectacle and satire.
- **Solo Leveling** (Chugong, web novel and manhwa): E to S hunter ranks, gates, and a unique solo-levelling path. Take: rank letters as public status.
- **The Wandering Inn** (pirateaba): classes and skills granted on sleep, with bracketed names. Take: levelling as a quiet personal moment rather than a combat reward. (MEDIUM confidence)
- **He Who Fights With Monsters** (Shirtaloon): rank metals reported in system boxes. Take: a rank ladder layered on a readable interface.

## Pitfalls

- **Stat bloat and blue-box overload** (Pitfall B4): too many stats and full sheets every chapter bury the story.
- **Numbers without a scale rule**: state what one point of a stat means, or readers cannot judge any number.
- **Stats that fail the scene test**: each stat must change something a reader can see in a scene; drop any that do not.
- **Level inflation with no qualitative change**: levels that only add numbers stop feeling like progress.

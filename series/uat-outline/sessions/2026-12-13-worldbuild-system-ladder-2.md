---
type: session
status: draft
schema_version: 1
series: uat-outline
mode: worldbuild
session_date: 2026-12-13
decisions: ["[[uat-outline-D-0049-technique-stays-force-resets]]", "[[uat-outline-D-0050-skills-keep-full-power]]", "[[uat-outline-D-0051-skill-slots-by-class]]", "[[uat-outline-D-0052-skills-shape-evolution-offer]]", "[[uat-outline-D-0053-ability-scores-reset]]", "[[uat-outline-D-0054-diminishing-skill-returns]]", "[[uat-outline-D-0055-derived-scores-limit-skills]]", "[[uat-outline-D-0056-skills-cap-and-unlock]]", "[[uat-outline-D-0057-single-xp-pool]]", "[[uat-outline-D-0058-victory-levels-use-skills]]", "[[uat-outline-D-0059-hard-fights-pay-both]]", "[[uat-outline-D-0060-advanced-has-the-edge]]", "[[uat-outline-D-0061-loot-rarity-tier-colors]]", "[[uat-outline-D-0062-metal-tier-colors]]", "[[uat-outline-D-0063-level-and-class-inspectable]]"]
---
# Worldbuild: system ladder, skills

## Goal

Define skills as a secondary progression axis and track, and link it to level and class.

## Log

- The author: "Let's add a skill system which is an axis and track, because the skills level up, and carry over between evolutions. Brainstorm some specifics."
- Read as settled intent, not yet canon: skills are a secondary axis, have their own levels, and carry over between evolutions. P1 and P2 are alternatives for what a level reset does to carried skills. P3 and P4 are add-ons to either.
- Flagged: carried skills soften "a freshly evolved character is as weak as any level 1" (D-0006).
- The author: "1 needs more detail; what is it about levels that caps the power of a remort's skills? The ability scores they're based on being reset as well? A diminsihing returns system that affects skills that have been leveled past class level?"
- P5 to P7 answer that question with three mechanisms.
- The author: "accept 5 7, park 7. Skills are active abilities that cap at Level 5, rather than going to 99 like classes. However, many skills give you a new skill when you cap them. Getting Cleave to 5 gives you Whirlwind at level 0. Whirlwind consumes a lot of Stamina, so you won't be using it at level 1. Let's add the concept of Derived Scores here. Stamina is an example of one, it's calculated from some of your Ability Scores. That's the main thing inhibiting immediate use of high level skills, not the base scores in and of themselves; A reset Strength Score just makes your axe do less damage, but if you're fighting newbie slimes again, it's not a relative loss."
- "park 7" read as park P6.
- The author's changes are recorded as P5a, P7a and P8.

- The author: "A Base level 1 beating an Advanced level 1 of a similar nature (Warrior vs Champion) is that the Base plays smart. The Base could be grinding out those skills to neutralize that advantage, but do they prioritize skills, or do they prioritize leveling quickly?"

## Proposals

### P1: Technique stays, force resets
Ruling: parked -> [[uat-outline-D-0049-technique-stays-force-resets]]
Covers: CP-08, CP-09, LC-04
(Genre default.) Skills are active or passive, level through use, and change form at milestone levels; two can fuse. All of them carry over. A skill's force scales with character level, so a freshly evolved character keeps every trick and every bit of finesse but hits like a level 1. D-0006 holds with one addition: fresh evolutions are weak, not helpless.

### P2: Carried skills keep full power
Ruling: rejected -> [[uat-outline-D-0050-skills-keep-full-power]]
Covers: CP-08, CP-09, LC-04
Skills are active or passive, level through use, and change form at milestone levels; two can fuse. All of them carry over. Skill strength depends only on skill level, so a freshly evolved veteran has a frail body and frightening technique. This revises D-0006, which says a freshly evolved character is as weak as any level 1.

### P3: Skill slots set by class stage
Ruling: accepted -> [[uat-outline-D-0051-skill-slots-by-class]]
Covers: CP-09
Add-on. A character has a limited number of equipped skills, and each evolution adds slots. Every learned skill and its levels are kept, and swapping takes time or a safe place. Fusing two skills frees a slot. Scarcity makes builds a choice.

### P4: Skills shape the evolution offer
Ruling: accepted -> [[uat-outline-D-0052-skills-shape-evolution-offer]]
Covers: CP-09
Add-on. The classes offered at level 99 depend on which skills were levelled, so practice steers the future. This answers part of the open question from D-0048 (what decides the classes offered).

### P5: Ability scores reset with level
Ruling: revised -> P5a
Covers: CP-08, CP-09, LC-04
(Genre default, as a guess about reset systems.) Skills are active or passive, level through use, change form at milestone levels, and can fuse. A skill's level is its technique; its force comes from the ability score behind it. Scores come from levels and reset with them, so a reset weakens every skill until the scores are rebuilt. No separate penalty rule is needed.

### P5a: Ability scores reset with level
Ruling: accepted -> [[uat-outline-D-0053-ability-scores-reset]]
Covers: CP-08, CP-09
Ability scores come from levels and reset with them. A reset score weakens what it feeds, for example a lower Strength means an axe does less damage. Against low-level foes this is not a relative loss.

### P6: Diminishing returns past class level
Ruling: parked -> [[uat-outline-D-0054-diminishing-skill-returns]]
Covers: CP-08, CP-09, LC-04
Skills are active or passive, level through use, change form at milestone levels, and can fuse. Skill levels up to the current class level count in full; levels above it count for less and less. This holds whether or not ability scores reset. It also limits anyone who grinds one skill far ahead of their level.

### P7: Power is paid from a pool that resets
Ruling: revised -> P7a
Covers: CP-08, CP-09, LC-04
Skills are active or passive, level through use, change form at milestone levels, and can fuse. A carried skill works at full strength but costs stamina or mana according to its skill level, and the pool is set by character level. A freshly evolved veteran can throw one enormous blow and then has nothing left. This softens D-0006 for as long as the pool lasts.

### P7a: Derived Scores limit high-level skills
Ruling: accepted -> [[uat-outline-D-0055-derived-scores-limit-skills]]
Covers: CP-08, CP-09
Derived Scores are calculated from some Ability Scores; Stamina is one. High-level skills cost a lot of Stamina, so a low-level character cannot make ready use of them. This, more than the reset scores, holds back carried skills.

### P8: Skills cap at level 5 and unlock new skills
Ruling: accepted -> [[uat-outline-D-0056-skills-cap-and-unlock]]
Covers: CP-08, LC-04
The author's own statement. Skills are active abilities that cap at level 5. Many skills give a new skill at level 0 when capped: Cleave at 5 gives Whirlwind at 0.

### P9: One XP pool, split between level and skills
Ruling: rejected -> [[uat-outline-D-0057-single-xp-pool]]
Covers: LC-02
Fights and quests pay XP, and the character spends it on either class level or skill levels. Every skill point visibly delays evolution. Clear to read, but builds can be planned like a spreadsheet.

### P10: Levels from victory, skills from use
Ruling: accepted -> [[uat-outline-D-0058-victory-levels-use-skills]]
Covers: LC-02
(Genre default.) Level XP scales with how dangerous the foe is; skill levels come from using the skill. Grinding Cleave on newbie slimes raises Cleave but barely moves the level, so the cost is time.

### P11: Hard fights pay both
Ruling: parked -> [[uat-outline-D-0059-hard-fights-pay-both]]
Covers: LC-02
Skill levels come only from use against a foe that could hurt you, and so does good level XP. Playing smart pays less of both than fighting on the edge, and safe grinding stalls.

### P12: A Champion beats a Warrior unless outplayed
Ruling: accepted -> [[uat-outline-D-0060-advanced-has-the-edge]]
From the author's words: a level 1 Base beats a level 1 Advanced of a similar nature by playing smart, and can grind skills to neutralize the advantage. Alone at the same level, the Advanced character has the edge, from carried skills and a stronger class. This revises "same level, both alone: comparable" (D-0006).

### P13: Level and class can be inspected
Ruling: accepted -> [[uat-outline-D-0063-level-and-class-inspectable]]
Covers: CP-11
Characters perceive progress through the System's screens. Anyone can inspect another character and see their level and class, with the class name colored by tier. Skills and scores stay private (Claude's reading of the author's answer). The author's words: "Level, Class, and the class name is colored by tier, so \"inspectable\"".

### P14: Tier colors follow loot rarity
Ruling: rejected -> [[uat-outline-D-0061-loot-rarity-tier-colors]]
(Genre default.) Base is white, Advanced is blue, Summit is gold.

### P15: Tier colors are metals
Ruling: accepted -> [[uat-outline-D-0062-metal-tier-colors]]
Base is iron grey, Advanced is silver, Summit is gold. People speak of "a silver" or "going gold".

## Outcomes

- P1 parked: [[uat-outline-D-0049-technique-stays-force-resets]]
- P2 rejected: [[uat-outline-D-0050-skills-keep-full-power]]
- P3 accepted: [[uat-outline-D-0051-skill-slots-by-class]]
- P4 accepted: [[uat-outline-D-0052-skills-shape-evolution-offer]]
- P5a accepted: [[uat-outline-D-0053-ability-scores-reset]]
- P6 parked: [[uat-outline-D-0054-diminishing-skill-returns]]
- P7a accepted: [[uat-outline-D-0055-derived-scores-limit-skills]]
- P8 accepted: [[uat-outline-D-0056-skills-cap-and-unlock]]
- P9 rejected: [[uat-outline-D-0057-single-xp-pool]]
- P10 accepted: [[uat-outline-D-0058-victory-levels-use-skills]]
- P11 parked: [[uat-outline-D-0059-hard-fights-pay-both]]
- P12 accepted: [[uat-outline-D-0060-advanced-has-the-edge]]
- P13 accepted: [[uat-outline-D-0063-level-and-class-inspectable]]
- P14 rejected: [[uat-outline-D-0061-loot-rarity-tier-colors]]
- P15 accepted: [[uat-outline-D-0062-metal-tier-colors]]

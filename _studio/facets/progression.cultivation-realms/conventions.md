---
type: facet-part
status: canon
schema_version: 1
facet_id: progression.cultivation-realms
facet_part: conventions
---

# Cultivation realms: conventions

## Recognizability anchors

- **Named major realms with sub-stages**: power is a chain of named realms, each split into stages. The realm name is the first thing a reader asks about any character.
- **Energy and affinities**: qi, spiritual energy or essence, often split by element or attribute; a cultivator draws it in, refines it and stores it.
- **Dantian and meridians**: the body model. Energy collects in the dantian and flows through meridians; damage to either cripples cultivation.
- **Talent**: spirit roots, special physiques and aptitude grades decide how fast and how far someone can climb.
- **Cultivation methods vs combat techniques**: a method is how one advances; a technique is what one does in a fight. Both are graded.
- **Bottlenecks and failed breakthroughs**: advancing can stall, and a forced or flawed breakthrough risks qi deviation (injury, madness, a crippled foundation).
- **Tribulations**: tests at major thresholds, such as heavenly lightning or heart demons.
- **Dao, intent, laws, domains**: the qualitative axis. Comprehension of a principle matters alongside raw energy and often gates the higher realms.
- **Resources**: pills, spirit stones, herbs, beast cores and inheritances, all graded and contested.
- **Sects and clans**: sect ranks (outer, inner and core disciples, elders, patriarchs), cultivation clans, rogue cultivators outside any sect, and the orthodox vs demonic split.
- **Lifespan by realm**: each major realm extends life, so rank shapes generations, politics and grief.

## Ladder shapes

- **The common chain**: Qi Condensation -> Foundation Establishment -> Core Formation -> Nascent Soul -> Spirit Severing -> ... -> Immortal. This is a genre pattern, not a fixed standard; exact chains vary by novel.
- **Sub-stages**: Early/Middle/Late/Peak, or numbered layers (1-9 or 1-10) ending in "Great Perfection".
- **Numbered ranks**: Reverend Insanity uses numbered ranks (Rank 1-9 Gu Masters), each with stages.
- **Upper realms**: many novels place the top of one world's ladder at the bottom of a higher world's, giving a built-in reset point.

## Naming conventions

- Technique and treasure grades: Heaven/Earth/Mystic/Yellow (天地玄黄), or Mortal/Spirit/Earth/Heaven. Store the label in `grade` and the order in `grade_tier`.
- Spirit stones: low, mid, high and top grade.
- Pills: numbered ranks, often tied to the alchemist's own rank.
- Realm names read as translated compounds ("Foundation Establishment", "Nascent Soul"); keep the translation consistent across the series.
- Pinyin without tone marks in filenames; true names go in `display_name` or `native_name`.

## Touchstones

- **Reverend Insanity** (Gu Zhen Ren, web novel): Gu serve as both techniques and resources, aptitude grades A-D fix early potential, and the world is Darwinian. Take: costs on everything, and a cruel, indifferent world that does not reward virtue.
- **I Shall Seal the Heavens** (Er Gen, web novel): the canonical realm chain and layered sect politics. Take: a ladder readers recognize at once, with sect rank and realm rank pulling against each other.
- **Battle Through the Heavens** (Tian Can Tu Dou, web novel): an alchemist MC, with rare flames as contested resources. Take: a profession that feeds the main ladder, linking cultivation to crafting.
- **Coiling Dragon** (I Eat Tomatoes, web novel): cultivation structure under a western-fantasy skin. Take: the realm-and-laws structure survives a change of setting (MEDIUM confidence).

## Pitfalls

- **Realm inflation (B5)**: nine realms times nine stages, so each step means nothing. Fewer realms, each with a clear qualitative change.
- **Realms that differ only in numbers**: each realm should unlock something (flight, divine sense, lifespan, a domain).
- **Resources with no scarcity**: pills and stones handed out freely remove the economy and the conflict around it.
- **Sect politics as wallpaper**: ranks and elders that never cost anyone anything. Give sect standing real stakes.

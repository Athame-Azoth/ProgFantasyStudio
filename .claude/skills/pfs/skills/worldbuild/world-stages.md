# World stages

Procedures for the seven world stages of `/pfs:worldbuild`. The order below is a suggestion; the author may jump (with the warnings in [SKILL.md](SKILL.md)).
Each H2 is one stage and matches a heading of `_studio/checklists/core-world.md`. Everything here produces proposals in the stage session note; canon comes only through `/pfs:promote`.
Facet items for a stage come from the `readiness.mjs --gate G1` MISSING lines whose text belongs to it; steer toward them alongside the core items.

## core-fantasy

- Core items: CW-01, CW-02, CW-03.
- Proposes: one `world` note with `area: core-fantasy` (one or two sentence core fantasy, the central fault line, why power matters to ordinary people).
- Open with: What does a reader get to be and do here that they cannot elsewhere? What in this world is unstable, contested or hidden? What changes in daily life for someone who climbs, and for someone who cannot?
- Playability: state the fantasy as something any reader could step into, not as the MC's arc.
- Done when: CW-01..03 and this stage's facet items are covered or waived.

## geography

- Core items: CW-04, CW-05, CW-06.
- Proposes: `location` notes (`location_kind`, `parent_location` for nesting) plus one `world` note with `area: geography` for scale and the region overview.
- Open with: What is the map's scale (one city, a continent, many realms)? Where do resources, danger and the strong concentrate? Where could a starting character come from, and where would they dream of reaching?
- Playability: offer more than one plausible starting place, so a reader's OC need not share the MC's hometown.
- Done when: CW-04..06 and this stage's facet items are covered or waived.

## history

- Core items: CW-07, CW-08.
- Proposes: `world` notes with `area: history`. Once a canon calendar exists, set `t_year` and `t_sort` from `node scripts/canon-query.mjs date`; before that, use plain era labels and leave `t_*` unset.
- Open with: Which eras shaped the present? What past event (a fallen apex, a war, a cataclysm) still bends politics or the power system? Who remembers it, and who profits from forgetting?
- Playability: give history hooks a reader could chase (ruins, lost techniques, grudges), not only backstory for the MC.
- Done when: CW-07..08 and this stage's facet items are covered or waived.

## factions

- Core items: CW-09, CW-10, CW-11.
- Proposes: `faction` notes (`faction_kind`), each filling `## Paths a reader could join` with how an outsider joins and what membership offers.
- Open with: Who are the major powers, how strong are they by tier, and what does each want? Where is the live tension between them? How does an outsider get in, and what does it cost?
- Playability: every major faction must be joinable by a reader's OC; a faction only the MC can enter is a pitfall.
- Done when: CW-09..11 and this stage's facet items are covered or waived.

## economy

- Core items: CW-12, CW-13.
- Proposes: one `world` note with `area: economy` plus `item` notes (`item_kind: currency`, consumables such as pills or potions).
- Open with: What do people trade, and what counts as money for mortals versus the powerful? Who controls the scarce resources, and how is that control enforced? What does a poor climber do to get ahead?
- Playability: show how a reader with nothing could earn a start (work, contracts, scavenging), not only inherited wealth.
- Done when: CW-12..13 and this stage's facet items are covered or waived. Do not invent prices or rates the fiction does not show.

## calendar

- Core items: CW-14, CW-15.
- Proposes: one `world` note with `area: calendar`, named after the calendar's in-world name (never `calendar.md`; check the basename with `node scripts/canon-query.mjs check-name --name <basename>`).
- Open with: What marks a year here (seasons, a sky event, a ruler's reign)? What is the epoch, and is there a year zero? Which festivals sit outside the months? In which year does the story open?
- Playability: festivals and seasonal events give a reader things to plan around.
- Draft the `pfs-calendar` block (format in `_studio/schemas/world.md`) inside the proposal text of the session note.
- Test it with `node scripts/canon-query.mjs date --series <slug> --calendar <session note path> --year=<Y> --month <m> --day <d>` and show the author the `t_sort` and label it prints.
- While testing, keep exactly one draft `pfs-calendar` block per session note and revise it in place; never append a second block, because `canon-query.mjs date --calendar` reads only the first block in the file.
- Keep the year at most 1000 days; a longer year uses a coarser `day_unit`.
- Once the calendar is canon, every `t_*` value anywhere comes from `canon-query.mjs date`, never from mental arithmetic.
- Done when: CW-14..15 and this stage's facet items are covered or waived.

## naming

- Core items: CW-16, CW-17.
- Proposes: `world` notes with `area: naming`, one per culture (`naming-<culture>.md`), plus `glossary` terms for recurring in-world words.
- Open with: Which cultures need their own naming conventions? Which familiar pattern from the declared facets is the starting point? Do place and faction names follow one convention or several, and where is the border?
- Playability: a reader should be able to name their own OC by following the convention.
- Follow [naming.md](naming.md) for convention notes, name checks and banned-list growth.
- Done when: CW-16..17 and this stage's facet items are covered or waived.

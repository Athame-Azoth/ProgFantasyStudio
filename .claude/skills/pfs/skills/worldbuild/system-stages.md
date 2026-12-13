# System stages

Procedures for the six stages of `/pfs:worldbuild system`. The ceiling comes first (WLD-02, D-03): the ladder, costs and paths are all measured against where the top is.

- Design-doc rigor means written rules plus tables (tiers, costs, paths, resources, cross-tier rules), not a simulation.
- Never invent numbers the fiction does not show (Phase 1 D-07). Where the fiction is qualitative, the table cell is qualitative.
- Check genre assumptions against how the source genres actually present power (pfs-core "Numbers and genre honesty").
- `power_rating` is author-only meta and never appears in-world or in proposal text meant as in-world fact.
- Every system note takes `area`, `progression_model` and `system_version` (see `_studio/schemas/system.md`); body tables go under `## Tables`.
- Everything here produces proposals in the stage session note; canon comes only through `/pfs:promote`.

## ceiling

- Core items: CP-03.
- Proposes: one `system` note with `area: ceiling`.
- Design-doc output: what the apex is (a realm, a level, a state of being); what the reader sees of it early (a glimpse, a rumor, a figure on stage); whether anyone currently stands there (feeds CP-14).
- Open with: What is the highest thing a person can become? When does the reader first sense it? Is the apex occupied, empty, or forbidden?
- Done when: CP-03 and this stage's facet items are covered or waived.

## ladder

- Core items: CP-01, CP-02, CP-04, CP-08, CP-09, CP-11.
- Proposes: one `system` note with `area: ladder` plus one `realm` note per tier (`realm_tier` integer, 0 = mortal or unawakened).
- Design-doc output: a tier table

  | realm_tier | Name | What changes qualitatively | Bottleneck / gate | Who typically stands here |
  |---|---|---|---|---|

  plus the secondary axes (zero or more) with what each changes, the written rule linking the primary axis to each secondary axis when facets mix, and how a character perceives progress (the interface; see the interface facet if declared).
- Open with: How many tiers, and in which direction does the ladder run? What does each tier change beyond "stronger"? What blocks the step between tiers, and what clears it?
- Done when: CP-01, CP-02, CP-04, CP-08, CP-09, CP-11 and this stage's facet items are covered or waived.

## costs

- Core items: CP-05.
- Proposes: one `system` note with `area: costs`.
- Design-doc output: a table

  | Advance | Resource cost | Time | Risk | Social price |
  |---|---|---|---|---|

- Open with: What does each breakthrough cost in resources and time? What can go wrong (injury, madness, death)? What does climbing cost a person socially?
- Done when: CP-05 and this stage's facet items are covered or waived.

## paths

- Core items: CP-07, CP-13, CP-14.
- Proposes: one `system` note with `area: paths` plus `technique` notes (`technique_kind`, `grade`, `grade_tier`, `realm_tier` as the minimum tier).
- Design-doc output: a path table

  | Path | Entry point | Signature abilities | Route to the ceiling | Factions that teach it |
  |---|---|---|---|---|

  with at least 4-5 reader-pickable paths, each viable toward the ceiling; how abilities are gained, graded (`grade`, `grade_tier`) and evolved; who other than the MC sits at or near the apex.
- Open with: Which paths could a reader pick on day one? How does a technique get stronger or evolve? Who already reached the top by each path?
- When this stage ends, offer the playability review in [playtest.md](playtest.md).
- Done when: CP-07, CP-13, CP-14 and this stage's facet items are covered or waived.

## resources

- Core items: CP-06.
- Proposes: one `system` note with `area: resources` plus `item` notes (`item_kind`, `grade`, `grade_tier`).
- Design-doc output: a table

  | Resource | Kind | Rarity by tier | Who controls it | Used for |
  |---|---|---|---|---|

- Open with: What do climbers consume at each tier? Which resources are the bottleneck, and who holds them? What is common at low tiers and priceless at high ones?
- Done when: CP-06 and this stage's facet items are covered or waived.

## cross-tier

- Core items: CP-10, CP-12.
- Proposes: one `system` note with `area: cross-tier`.
- Design-doc output: the rule for when a lower tier can beat a higher one and at what cost (techniques, treasures, terrain, sacrifice), plus at least one conflict in the world that getting stronger cannot solve.
- Open with: Can a lower tier ever win, and what does it pay? How rare should that be, given the genre? What problem would stay unsolved even for someone at the apex?
- Done when: CP-10, CP-12 and this stage's facet items are covered or waived.

## Facet items

Facet [G2] and [G3] items come from the `MISSING` lines of `readiness.mjs --gate G2,G3` (full command: `node scripts/readiness.mjs --series <slug> --gate G2,G3`). Place each into the stage its text belongs to (D-05); there is no static facet-to-stage map. Use `Covers:` with exactly the IDs printed.

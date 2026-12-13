---
type: schema
status: canon
schema_version: 1
schema_for: heroine
---

# Heroine schema

## Purpose

A heroine note holds the concept and planned arc of one heroine, separately from her character sheet. The note holds the PLAN (D-09): where she enters and where each bond stage is meant to fall. The reached state is held by snapshots. The same note type serves `love-interest` characters (D-20). It can exist as a concept before any sheet does: an idea captured by the request router lands in the parking lot, and heroines can be auditioned with `/pfs:interview`. Once she has a cast head sheet, `character` links to it.

Filename: `series/<slug>/heroines/<char-slug>-heroine.md`. Append `-2` if `canon-query check-name` reports the name taken.

Each heroine is a person first. Her want, wound and goal, and her tie to a faction, are written independently of the MC, so she has a life the MC walks into rather than one built around him.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `heroine` |
| `status` | required | Canon ladder |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `display_name`, `native_name`, `aliases` | optional | True names |
| `tags`, `cssclasses` | optional | Obsidian defaults |
| `sources` | optional | Decisions this note rests on |
| `character` | optional | Her cast head sheet, once one exists |
| `faction`, `organization` | optional | Her faction and membership |
| `realm`, `realm_tier` | optional | Her power at introduction |
| `t_sort` | optional | In-world time of her introduction |
| `arc` | optional | Arc of her introduction |
| `archetype`, `party_role`, `meet_type` | optional | Roster comparison fields |
| `heroine_pacing` | optional | Overrides the series pacing preset for her; absent = inherit STATE |
| `covers` | optional | Readiness checklist IDs this note covers; counted only when canon |
| `bond_at_<n>`, `bond_arc_<n>` | optional | Planned placement of bond stage rank n (see Placement) |
| `book`, `chapter`, `story_sort` | optional | Planned introduction point |
| `bond_stage`, `bond_stage_rank` | optional | Reached state is held by snapshots (changed only through `/pfs:snapshot`); do not maintain it on the heroine note |
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |

## Ordering fields

- `story_sort = book * 1000 + chapter` (planned introduction point)
- `t_sort` (in-world time of introduction)
- `bond_at_<n>` = book * 1000 + chapter (planned point for stage rank n)
- `bond_stage_rank` orders bond stages; `realm_tier` orders power.

## Body sections

- `## Concept` (includes a line `- Age:` stating she is an adult)
- `## Want, wound and goal` (three lines: `- Want:`, `- Wound:`, `- Goal:`)
- `## Faction tie`
- `## Introduction`
- `## Bond arc`
- `## After commitment` (what she keeps wanting and doing after the bond, HM-08)
- `## Open questions`

## Placement

- `book`, `chapter`, `story_sort` place the introduction; `chapter: 0` = unspecified.
- `bond_at_N` = book * 1000 + chapter for stage rank N.
- `bond_arc_N` = arc name for stage rank N.
- Each stage needs a book or an arc; chapter is optional (D-10).

Default ranks:

| Rank | Stage |
|------|-------|
| 1 | Meet |
| 2 | Friction or test |
| 3 | Shared crisis |
| 4 | Vulnerability reveal |
| 5 | Commitment |

## Pacing presets

The series preset is `heroine_pacing` in STATE. The author may edit this table, and any heroine may override the series preset with `heroine_pacing` on her note.

| Preset | Introductions | Meet to Commitment |
|--------|---------------|--------------------|
| `slow-burn` | at most 1 new heroine per book | meet to commitment about 3 or more books |
| `steady` | about 1 new heroine per book | about 2 books |
| `fast` | 2 or more new heroines per book allowed | within about 1 book |

## Heat and content

The series heat level is `heat` in STATE (D-11):

| Heat | Meaning |
|------|---------|
| `none` | No romantic beats |
| `sweet` | Romance, nothing on page |
| `steamy` | Scenes that fade or stay brief |
| `explicit` | On-page scenes planned as beats |

Every heroine or love interest in a romance arc is an adult; no romantic or sexual beat is planned for a minor.

v1 is planning-only: at `explicit`, scenes are listed as planned beats.

```yaml pfs-schema
type: heroine
version: 1
required: [type, status, schema_version, series]
optional: [display_name, native_name, aliases, tags, cssclasses, sources, character, faction, organization, realm, realm_tier, t_sort, book, chapter, story_sort, bond_stage, bond_stage_rank, needs_review, review_reason, covers, arc, archetype, party_role, meet_type, heroine_pacing]
patterns: ["bond_at_[1-9]", "bond_arc_[1-9]"]
```

```yaml pfs-example
type: heroine
status: canon
schema_version: 1
series: demo
display_name: "Su Lan"
character: "[[Su Lan]]"
faction: "[[Crimson Lotus Valley]]"
archetype: "kuudere rival"
party_role: "formation support"
meet_type: "rival"
book: 1
chapter: 9
story_sort: 1009
bond_at_1: 1009
bond_at_3: 2000
bond_arc_3: "Valley siege"
covers: [HM-02, HM-10]
sources: ["[[demo-D-0014-su-lan]]"]
```

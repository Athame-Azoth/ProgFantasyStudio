---
type: schema
status: canon
schema_version: 1
schema_for: heroine
---

# Heroine schema

## Purpose

A heroine note holds the concept and arc of one heroine, separately from her character sheet. It can exist as a concept before any sheet does: an idea captured by the request router lands in the parking lot, and heroines can be auditioned with `/pfs:interview`. Once she has a cast head sheet, `character` links to it.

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
| `book`, `chapter`, `story_sort` | optional | Planned introduction point |
| `bond_stage`, `bond_stage_rank` | optional | Current bond stage and its integer rank; stages are defined by the relationship facet (Phase 3) |
| `needs_review`, `review_reason` | optional | Impact-pass flag and the decisions that raised it; metadata only, cleared after the author reviews (CAN-07) |

## Ordering fields

- `story_sort = book * 1000 + chapter` (planned introduction point)
- `t_sort` (in-world time of introduction)
- `bond_stage_rank` orders bond stages; `realm_tier` orders power.

## Body sections

- `## Concept`
- `## Want, wound and goal`
- `## Faction tie`
- `## Introduction`
- `## Bond arc`
- `## Open questions`

```yaml pfs-schema
type: heroine
version: 1
required: [type, status, schema_version, series]
optional: [display_name, native_name, aliases, tags, cssclasses, sources, character, faction, organization, realm, realm_tier, t_sort, book, chapter, story_sort, bond_stage, bond_stage_rank, needs_review, review_reason]
```

```yaml pfs-example
type: heroine
status: idea
schema_version: 1
series: demo
display_name: "Su Lan"
faction: "[[Crimson Lotus Valley]]"
realm: "Qi Condensation"
realm_tier: 1
book: 1
chapter: 9
story_sort: 1009
bond_stage: "Wary allies"
bond_stage_rank: 1
```

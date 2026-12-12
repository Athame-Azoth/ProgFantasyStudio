---
type: schema
status: canon
schema_version: 1
schema_for: session
---

# Session schema

## Purpose

A session note is the log of one working conversation: a brainstorm, interview, roleplay, worldbuilding pass, playtest or review. Sessions are never canon; use `status: draft`. Proposals are numbered in the body so a later promote step can turn them into decision notes.

For interviews and roleplay, `snapshot` names the snapshot the conversation is grounded in, so the character speaks from what they knew at that point.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `session` |
| `status` | required | Always `draft` |
| `schema_version` | required | 1 |
| `series` | required | Series slug |
| `mode` | required | brainstorm, interview, roleplay, worldbuild, playtest, devils-advocate, outline, review, other |
| `session_date` | required | Real-world date of the session |
| `aliases`, `tags`, `cssclasses` | optional | Obsidian defaults |
| `character` | optional | Character interviewed or played |
| `snapshot` | optional | Snapshot the session is grounded in |
| `decisions` | optional | Decisions it produced |
| `t_sort`, `story_sort` | optional | In-world and story position the session explored |

## Ordering fields

None; ordered by `decision_id` / `session_date`. `t_sort` and `story_sort` may be set when the session explores a specific point.

## Body sections

- `## Goal`
- `## Log`
- `## Proposals` (numbered P1, P2...)
- `## Outcomes`

```yaml pfs-schema
type: session
version: 1
required: [type, status, schema_version, series, mode, session_date]
optional: [aliases, tags, cssclasses, character, snapshot, decisions, t_sort, story_sort]
statuses: [draft]
```

```yaml pfs-example
type: session
status: draft
schema_version: 1
series: demo
mode: interview
session_date: 2026-01-15
character: "[[Elder Mo]]"
snapshot: "[[elder-mo_y0003d120_b02c014_planned_r2]]"
decisions: ["[[D-0001-realm-ladder]]"]
t_sort: 3120
story_sort: 2014
```

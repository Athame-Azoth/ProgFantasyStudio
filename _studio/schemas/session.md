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

## When a session note opens

- A session note opens the moment Claude makes its first numbered proposal in any routed dialogue (brainstorm, devil's advocate, worldbuild talk, interview, roleplay). Plain Q&A that proposes nothing never creates one (D-01).
- One note per topic. When the topic changes, Claude closes the note, opens a new one, and tells the author (D-02).
- The log is a summary of the exchanges plus the author's own statements quoted verbatim. It is not a transcript (D-03).
- Proposals are appended in the same turn they are made, so `/compact` or a crash loses nothing (D-04).

## Filename

`series/<slug>/sessions/YYYY-MM-DD-<mode>-<topic>.md`, where `<topic>` is 2-5 lowercase ASCII words joined by hyphens (e.g. `2026-01-15-brainstorm-mana-economy.md`). On a same-day collision append `-2`, `-3`. Check with `node scripts/canon-query.mjs check-name --name <basename>`.

## Interview and roleplay sessions

- Filename: `series/<slug>/sessions/YYYY-MM-DD-interview-<char-slug>.md` or `YYYY-MM-DD-roleplay-<char-slug>.md`; on a same-day collision append `-2`.
- Frontmatter: `mode: interview` or `mode: roleplay`, `character`, `snapshot`, `t_sort` (the snapshot's), and `characters` for an ensemble.
- Body: a summary plus the author's words verbatim, with the character's key lines quoted as `> ` lines.
- Every new fact the character reveals becomes a `### P<n>` proposal with `Ruling: open`, appended in the same turn.
- Heroine audition: `mode: interview`; `character`, `snapshot` and `t_sort` are omitted because no sheet exists yet.
- Nothing in an interview or roleplay session is canon (D-10).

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
| `characters` | optional | Every character in an ensemble interview or roleplay (D-13); each speaks from their own snapshot |
| `snapshot` | optional | Snapshot the session is grounded in |
| `decisions` | optional | Decisions it produced |
| `t_sort`, `story_sort` | optional | In-world and story position the session explored |

## Ordering fields

None; ordered by `decision_id` / `session_date`. `t_sort` and `story_sort` may be set when the session explores a specific point.

## Body sections

- `## Goal`
- `## Log`
- `## Proposals` (grammar below)
- `## Outcomes`

## Proposal grammar

```markdown
## Proposals

### P1: Qi is finite per star system
Ruling: open
Depletion scales with sect size; gives sects an expansion motive. (Genre default: infinite ambient qi.)

### P3: Sects seal mortal-born talent
Ruling: revised -> P3a

### P3a: Sects tax mortal-born talent instead of sealing it
Ruling: accepted -> [[demo-D-0012-sects-tax-talent]]

### P4: The Sunken Reaches as the drowned southern coast
Ruling: open
Covers: CW-04, SX-03
Two-sentence proposal text...
```

- Each proposal is an H3 `### P<n>: <title>` followed directly by one `Ruling:` line. The line uses a single colon, so it is not a Dataview inline field.
- `P<n>` numbers run within the session note.
- A revision appends a letter (`P3a`, `P3b`). The original keeps its text with `Ruling: revised -> P3a` (D-07).
- Ruling values: `open`, `accepted -> [[<decision>]]`, `rejected -> [[<decision>]]`, `parked -> [[<decision>]]`, `revised -> P<n><letter>`.
- "Unpromoted" means `Ruling: open`.
- An outline session ends in one consolidated proposal `### P<n>: Outline: <series|book N>`; beat proposals folded into it get `Ruling: revised -> P<n>` and create no decision (D-19).
- Never put a line starting `## ` inside a proposal (it ends the `## Proposals` section): write the embedded note's section headings as `#### `; `/pfs:promote` raises them to `## ` when it writes the note.
- An optional `Covers:` line directly after the `Ruling:` line lists the readiness checklist IDs (from `node scripts/readiness.mjs`) the proposal would cover if accepted. Single colon, so it is not a Dataview inline field. `/pfs:promote` copies these IDs into the canon note's `covers` list.
- Playtest OCs and their sheets live only in the session note body (`## Playtest OC`); they never become canon and never count toward gates (D-11).
- `/pfs:promote` updates the Ruling line, appends each new decision to `decisions:` and fills `## Outcomes`. The note stays `status: draft` (the lint allows only draft).

```yaml pfs-schema
type: session
version: 1
required: [type, status, schema_version, series, mode, session_date]
optional: [aliases, tags, cssclasses, character, characters, snapshot, decisions, t_sort, story_sort]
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
decisions: ["[[demo-D-0001-realm-ladder]]"]
t_sort: 3120
story_sort: 2014
```

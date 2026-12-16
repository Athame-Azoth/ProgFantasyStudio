---
type: schema
status: canon
schema_version: 1
schema_for: facet-part
---

# Facet part schema

## Purpose

A facet part is one of the five deeper files in a facet folder `_studio/facets/<facet_id>/`: `conventions.md`, `checklist.md`, `sheet-fields.md`, `tropes.md` and `prompts.md`. They load only when a skill needs them; the folder's `MODULE.md` (type `facet`, see `facet.md`) is the summary.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `facet-part` |
| `status` | required | `canon`; `draft` while being written |
| `schema_version` | required | 1 |
| `facet_id` | required | Equals the facet folder name |
| `facet_part` | required | Equals the basename without `.md` |
| `aliases`, `tags`, `cssclasses` | optional | Obsidian defaults |

## Part body shapes

- **`conventions.md`**: `# <Display>: conventions`, then `## Recognizability anchors`, `## Ladder shapes` (skins use `## Analogue map` instead), `## Naming conventions`, `## Touchstones`, `## Pitfalls`.
  - Touchstone bullets: `- **<Work>** (<author or medium>): <structural note>. Take: <what to take>.`
  - References name the work and say what to take; they never quote prose (D-07).
  - Low-confidence entries end with ` (LOW confidence: author to review)`.
- **`checklist.md`**: `# <Display>: checklist`, one intro line, then ID'd items (format in `facet.md`).
- **`sheet-fields.md`**: `# <Display>: sheet fields`, then:
  - `## Fields`: a table `| Field | Kind | Use |` listing only registry fields (backticked) or `stat_<name>` where the facet's fiction shows numbers.
  - Kind uses the registry kind names; fields meant for technique or realm notes start their Use cell with "Technique notes:" or "Realm notes:".
  - `## Body tables`
  - `## Numbers`
  - Optional `## Proposed for Phase 5`: new field names, never in the Fields table.
  - Cultivation and custom-cultivation define ranked qualitative fields, never `stat_*` (Phase 1 D-07).
- **`tropes.md`**: `# <Display>: tropes`, then `## Use`, `## Subvert`, `## Avoid`. Genre knowledge, not prose anti-slop rules (principle 8).
- **`prompts.md`**: `# <Display>: prompts`, then `## Brainstorm questions`, `## Interview questions`. Questions ask the author; they never answer for them.

## Ordering fields

None.

## Body sections

See `## Part body shapes` above.

```yaml pfs-schema
type: facet-part
version: 1
required: [type, status, schema_version, facet_id, facet_part]
optional: [aliases, tags, cssclasses]
statuses: [draft, canon]
```

```yaml pfs-example
type: facet-part
status: canon
schema_version: 1
facet_id: progression.cultivation-realms
facet_part: conventions
```

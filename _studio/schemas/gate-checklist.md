---
type: schema
status: canon
schema_version: 1
schema_for: gate-checklist
---

# Gate checklist schema

## Purpose

A gate checklist is a studio-level readiness checklist in `_studio/checklists/`. The first one is the core G1 world list, `_studio/checklists/core-world.md`, with prefix `CW`; later phases add more.

It is not a facet folder: anything with a `MODULE.md` under `_studio/facets/` is loaded as a facet, so studio checklists live in their own folder.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `gate-checklist` |
| `status` | required | `canon`; `draft` while being written |
| `schema_version` | required | 1 |
| `checklist_prefix` | required | ID prefix, unique across facet and studio checklists (`CW` for the core world list) |
| `display_name`, `aliases`, `tags`, `cssclasses` | optional | Readable name and Obsidian defaults |

## Checklist body

- Item lines use exactly `- [ ] <ID> [G<n>] <text>`, the same shape as facet checklists (`CHECKLIST_LINE_RE`). Example: `- [ ] CW-01 [G1] The world's map and its major regions are named.`
- IDs are stable and never renumbered. A retired item keeps its line, with `(retired)` appended to the text.
- Each `## ` heading names a worldbuild stage and becomes the item's `section` in `readiness.mjs`.
- A series' G1 list is the studio `[G1]` items, plus the `_core-progression` `[G1]` items, plus the `[G1]` items of each declared facet.

## Ordering fields

None.

## Body sections

- `# <Display name>`, one intro line, then one `## <Stage>` heading per worldbuild stage with its ID'd items.

```yaml pfs-schema
type: gate-checklist
version: 1
required: [type, status, schema_version, checklist_prefix]
optional: [display_name, aliases, tags, cssclasses]
statuses: [draft, canon]
```

```yaml pfs-example
type: gate-checklist
status: canon
schema_version: 1
checklist_prefix: CW
display_name: "Core world checklist"
```

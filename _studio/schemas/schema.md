---
type: schema
status: canon
schema_version: 1
schema_for: schema
---

# Schema schema

## Purpose

The docs in `_studio/schemas/` define every note type in the studio. Each one is readable prose for the author and also carries machine blocks that the lint hook and the Obsidian property-type sync read. This doc explains how those docs work and is itself the schema for them (`type: schema`).

## The three fenced block tags

| Block | Where | What it holds |
|-------|-------|---------------|
| ```` ```yaml pfs-fields ```` | `_fields.md` only | The vault-wide field registry: every property name, its kind, and any enum, format or meta flag. Plus `patterns` for families of fields such as `stat_*`. |
| ```` ```yaml pfs-schema ```` | One per note-type doc | `type`, `version`, `required`, `required_full` (character only), `exempt_full` (character only): per role, keys from `required_full` that are not required, `optional`, `patterns`, `statuses`. Every key listed must be a registry field or match a registry pattern. `statuses` (optional): the subset of the canon ladder this type may use; absent = full ladder. |
| ```` ```yaml pfs-example ```` | One per note-type doc | The frontmatter of a valid example note, without the `---` fences. The lint tests check every example and expect zero findings. |

Every note type requires `type`, `status` and `schema_version`.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `schema` |
| `status` | required | Normally `canon` |
| `schema_version` | required | Version of this schema schema (1) |
| `schema_for` | required | The type or topic the doc defines; equals the `type` in its `pfs-schema` block |
| `aliases`, `tags`, `cssclasses` | optional | Obsidian defaults |

## Ordering fields

None; schema docs are not ordered.

## Body sections

`# <Type> schema`, `## Purpose`, `## Fields`, `## Ordering fields`, `## Body sections`, then the `pfs-schema` and `pfs-example` blocks.

## Changing schemas later

Schemas grow without migrating notes:

- **Add a field:** add it to the registry in `_fields.md` with a kind, then list it as `optional` in the types that use it. Existing notes stay valid with no migration because optional keys may be absent.
- **Bump a version:** raise a type's `version` only when its `required` list changes. Notes keep the `schema_version` they were written against, so the lint can tell old notes from new ones.
- **Never retype a field.** One property name has one type across the vault. A new meaning gets a new name.
- **Add a note type:** later phases add types ADDITIVELY, with no migration of existing notes. Phase 2 added `parking` and `state`; Phase 4 adds `location`, `item` and `glossary`. Each gets a new schema doc in this folder and a new value in the `type` enum. Existing notes are untouched.

## Files without a schema type

Every `CLAUDE.md`, the per-series `DASHBOARD.md`, the vault-level `series/ACTIVE.md` pointer and each `parking/PARKING.md` index carry no schema type; the lint excludes them by basename (`EXCLUDED_BASENAMES` in `scripts/lib/frontmatter.mjs`). The per-series `STATE.md` is a typed note (`type: state`) and is linted. The doc `filenames.md` documents conventions and has no `pfs-schema` block.

```yaml pfs-schema
type: schema
version: 1
required: [type, status, schema_version, schema_for]
optional: [aliases, tags, cssclasses]
```

```yaml pfs-example
type: schema
status: canon
schema_version: 1
schema_for: demo
```

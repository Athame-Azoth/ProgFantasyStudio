---
type: schema
status: canon
schema_version: 1
schema_for: tone
---

# Tone profile schema

## Purpose

A tone profile is a parameter file that sets every lever Claude uses when it frames brainstorm options, interview voices and planning suggestions (D-09, GEN-11).

This doc is the documented tone format (D-11): adding a tone means adding one file in `_studio/tones/` that follows it, with no harness code change.

A series declares exactly one `tone` in STATE and may note its own tweaks in the STATE `## Composition` section or the series CLAUDE.md (D-12). There is no tone blending.

Tone files live at `_studio/tones/<tone_id>.md`; the basename equals `tone_id`.

## Fields

| Field | Required | Meaning |
|-------|----------|---------|
| `type` | required | Always `tone` |
| `status` | required | `canon`; `draft` while being written |
| `schema_version` | required | 1 |
| `tone_id` | required | Tone ID; equals the file basename |
| `display_name` | required | Readable tone name |
| `touchstones` | required | Reference works, in precedence order |
| `aliases`, `tags`, `cssclasses` | optional | Obsidian defaults |

## Required headings

The body is `# <Display name>` (H1), then exactly these H2 headings in this order (tests enforce):

1. `## Touchstones and precedence`: each work and what to take from it; which wins on conflict
2. `## Moral frame`
3. `## MC stance`
4. `## Humor rules`
5. `## Narration register`
6. `## Stakes`
7. `## Secondary-cast defaults`
8. `## Moves to avoid`: concrete moves Claude never makes under this tone
9. `## Interview voice`
10. `## Preferred dialogue modes`
11. `## Planning implications`
12. `## Contrast check`: 3-5 observable markers used in the side-by-side UAT

## Adding a tone

1. Copy the heading list above into a new `_studio/tones/<id>.md` with this schema's frontmatter.
2. Fill each lever.
3. Add the tone to the Tones table in `_studio/STUDIO.md`.

References name works and say what to take; they never quote prose.

## Ordering fields

None.

## Body sections

The required headings above.

```yaml pfs-schema
type: tone
version: 1
required: [type, status, schema_version, tone_id, display_name, touchstones]
optional: [aliases, tags, cssclasses]
statuses: [draft, canon]
```

```yaml pfs-example
type: tone
status: canon
schema_version: 1
tone_id: demo-tone
display_name: "Demo tone"
touchstones: ["Work A", "Work B"]
```

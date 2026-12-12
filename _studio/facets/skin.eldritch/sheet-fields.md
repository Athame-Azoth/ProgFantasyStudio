---
type: facet-part
status: canon
schema_version: 1
facet_id: skin.eldritch
facet_part: sheet-fields
---

# Eldritch: sheet fields

## Fields

| Field | Kind | Use |
|---|---|---|
| `path` | link | The pathway or line of forbidden knowledge the character follows |
| `realm_stage_label` | text | Corruption or sanity state as a qualitative label (for example "stable", "fraying", "near loss of control") |
| `organization` | link | The secret society, church or bureau the character answers to |

## Body tables

- **Exposure**: `| Event | What was learned | Cost |`. Each contact with forbidden knowledge, what it revealed, and what it took (sanity, body, relationships).

## Numbers

None unless the series shows a sanity count on the page. By default corruption and sanity are qualitative labels.

## Proposed for Phase 5

- `corruption`: a qualitative label for accumulated taint, separate from `realm_stage_label`. Phase 5 registers it.

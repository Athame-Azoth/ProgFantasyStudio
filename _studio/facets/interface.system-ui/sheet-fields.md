---
type: facet-part
status: canon
schema_version: 1
facet_id: interface.system-ui
facet_part: sheet-fields
---

# System UI: sheet fields

## Fields

| Field | Kind | Use |
|---|---|---|
| `level` | integer | The level the status screen shows |
| `path` | link | Class or path named on the screen |
| `grade` | text | Rarity or grade label the System assigns |
| `grade_tier` | integer | Sort order for the grade label |
| `stat_<name>` | integer | Only if the series shows numbers on the screen; one field per declared stat |

## Body tables

**Status screen.** Character sheets record the screen as a plain table (never a blue-box code block), one row per line of the series' status screen template. The in-prose screen template itself lives in [[_studio/facets/interface.system-ui/conventions|conventions]].

| Screen line | Value | Last shown |
|---|---|---|
| (screen label) | (value as shown on the page) | (where it last appeared) |

## Numbers

The screen shows only what the series has declared. No stat appears on a sheet unless the series template lists it, and no value is invented beyond what the page has shown.

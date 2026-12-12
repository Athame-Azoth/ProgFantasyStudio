---
type: facet-part
status: canon
schema_version: 1
facet_id: progression.levels-classes
facet_part: sheet-fields
---

# Levels and classes: sheet fields

## Fields

| Field | Kind | Use |
|---|---|---|
| `level` | int | Current level (the main class level when tracks are separate) |
| `path` | text | Class name, in the series' bracket style |
| `grade` | text | Rarity or letter grade of the character, class or key item |
| `grade_tier` | int | Ascending integer for `grade` so grades sort |
| `realm` | text | Grade band label when levels are bundled (for example E-grade) |
| `realm_tier` | int | Ascending grade-tier band, 1 = entry band |
| `species` | link or text | Race, which may carry its own level track |
| `stat_<name>` | int | One field per declared stat, only when the series shows numbers on the page; the series declares the stat list |

## Body tables

**Stats**

| Stat | Value | Note |
|---|---|---|

**Skills**

| Name | Level | Grade | Active/passive |
|---|---|---|---|

**Titles**

| Title | Effect |
|---|---|

## Numbers

This facet is where numbers appear on the page. Numbers exist only for what the fiction shows; never invent a value for flavour. If the series keeps stats hidden from the reader, record them qualitatively in the body instead of as `stat_*` fields.

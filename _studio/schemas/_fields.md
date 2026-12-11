---
type: schema
status: canon
schema_version: 1
schema_for: fields
---

# Field registry

This is the single list of every frontmatter property the studio uses. Each note-type schema doc in this folder picks its required and optional keys from this list, and the lint hook and the Obsidian property-type sync both read the machine block at the bottom.

## Rules

- **One type per property name, vault-wide.** Obsidian stores one type per property name for the whole vault. If `realm_tier` is a number in one note it must be a number in every note. A field's kind never changes; a new meaning gets a new name.
- **Flat keys only.** No nested objects in frontmatter. Obsidian's Properties panel cannot edit them. Full stat sheets live in the note body as Markdown tables.
- **Quote every wikilink.** Write `faction: "[[Azure Cloud Sect]]"` and `allies: ["[[Lin Wei]]", "[[Mo Chen]]"]`. An unquoted `[[X]]` is parsed by YAML as a nested list and the link breaks.
- **In-world time is integers.** Never use the Obsidian Date type for in-world calendars. `date` is reserved for real-world ISO dates (`YYYY-MM-DD`), such as the day a session happened.
- **Text labels sit beside integer sort keys.** `realm` is the readable name; `realm_tier` is what queries sort and filter on. The same goes for `t_label` and `t_sort`.

## Kinds

| Kind | Obsidian type | Meaning |
|------|---------------|---------|
| `text` | Text | A single string. May have an enum (allowed values) or a format (regex). |
| `int` | Number | A YAML integer. Used for every ordering field. |
| `bool` | Checkbox | `true` or `false`. |
| `date` | Date | Real-world ISO date `YYYY-MM-DD` only. Never in-world time. |
| `list` | List | A list of plain strings. |
| `link` | Text | One quoted wikilink, `"[[X]]"`. |
| `links` | List | A list of quoted wikilinks, `["[[A]]", "[[B]]"]`. |
| `tags` | Tags | Obsidian's built-in `tags` property. |
| `aliases` | Aliases | Obsidian's built-in `aliases` property. |

## Fields

| Field | Kind | Values | Meaning |
|-------|------|--------|---------|
| `type` | text | world, faction, system, realm, technique, character, snapshot, heroine, decision, session, outline, schema | Note type; selects the schema doc |
| `status` | text | idea, draft, proposed, canon, rejected, superseded | Canon ladder |
| `schema_version` | int | | Version of the type schema the note was written against |
| `schema_for` | text | | Schema docs only: the type or topic the doc defines |
| `series` | text | | Series slug (not a link) |
| `display_name` | text | | True display name, may carry tone marks |
| `native_name` | text | | Name in native script |
| `aliases` | aliases | | Alternative names so wikilinks resolve |
| `tags` | tags | | Obsidian tags |
| `cssclasses` | list | | Obsidian CSS classes |
| `sources` | links | | Decision notes (D-####) this note rests on |
| `area` | text | | Sub-area of a world, system or decision note (geography, economy, ladder) |
| `affects` | links | | Notes this note changes or constrains |
| `progression_model` | text | | cultivation-realms, levels-classes, custom-cultivation, hybrid... |
| `system_version` | int | | Version of the series progression system |
| `realm` | text | | Display name of the realm or level band (text, not a link) |
| `realm_tier` | int | | 0 = mortal/unawakened, 1 = first realm...; the query field |
| `realm_stage` | int | | Sub-stage within a realm, 1-based |
| `realm_stage_label` | text | | Sub-stage label ("Early", "Peak") |
| `realm_stage_count` | int | | Number of sub-stages in a realm |
| `level` | int | | Level, only for systems that show levels on the page |
| `path` | text | | Class, pathway or archetype |
| `physique` | text | | Special physique |
| `bloodline` | text | | Bloodline |
| `comprehension` | text | | Qualitative comprehension or talent (no invented numbers) |
| `grade` | text | | Grade label of a technique, treasure or physique |
| `grade_tier` | int | | Integer ordering of grades |
| `technique_kind` | text | | Kind of technique (movement, attack, refinement...) |
| `power_rating` | int | meta | AUTHOR-ONLY meta planning number; never in-world |
| `role` | text | mc, heroine, rival, mentor, villain, supporting, minor | Story role |
| `sheet_detail` | text | full, line | Full sheet or stat line |
| `species` | text | | Species or race |
| `faction` | link | | Primary faction |
| `organization` | link | | Sect, guild, order or academy membership when distinct from faction |
| `faction_kind` | text | | Kind of faction (sect, clan, empire, guild...) |
| `parent_faction` | link | | Faction this one belongs to |
| `affiliations` | links | | Other affiliations |
| `allies` | links | | Allies |
| `rivals` | links | | Rivals |
| `enemies` | links | | Enemies |
| `mentors` | links | | Mentors |
| `family` | links | | Family |
| `bonds` | links | | Bonds (companions, heroines, contracted beasts) |
| `character` | link | | The character this note is about |
| `characters` | links | | Characters involved |
| `as_of` | link | | Head sheet: the snapshot it currently matches |
| `track` | text | baseline, planned, actual | Snapshot track |
| `t_year` | int | | In-world year (may be negative) |
| `t_day` | int | 0-999 | Day within the in-world year |
| `t_sort` | int | | In-world time sort key |
| `t_label` | text | | Readable in-world date |
| `book` | int | | Book number |
| `chapter` | int | 0-999 | Chapter in the book; 0 = start of book |
| `story_sort` | int | | Story-order sort key |
| `arc` | text | | Arc name |
| `precision` | text | chapter, arc, book, year | How precise the placement is |
| `revision` | int | | Revision number of a snapshot |
| `supersedes` | link | | Note this one replaces |
| `realizes` | link | | Planned snapshot an actual snapshot realizes |
| `bond_stage` | text | | Heroine bond stage label |
| `bond_stage_rank` | int | | Integer ordering of bond stages |
| `decision_id` | text | format `D-####` | Decision identifier |
| `outcome` | text | accepted, rejected, parked, revised | Promote verb recorded on a decision |
| `session_date` | date | | Real-world date of the session |
| `mode` | text | brainstorm, interview, roleplay, worldbuild, playtest, devils-advocate, outline, review, other | Session mode |
| `session` | link | | Session that produced a decision |
| `snapshot` | link | | Snapshot a session is grounded in |
| `decisions` | links | | Decisions a session produced |
| `outline_level` | text | series, book, arc, chapter | Outline granularity |

Pattern fields:

| Pattern | Kind | Meaning |
|---------|------|---------|
| `stat_<name>` | int | Series-declared numeric stat; only when the series system shows numbers on the page |

## Ordering fields (FND-05)

- `t_sort = t_year * 1000 + t_day` (0 <= t_day <= 999; monotonic even for negative years, because `t_day` is always non-negative and added to `t_year * 1000`).
- `story_sort = book * 1000 + chapter` (chapter 0 = start of book, use `precision: book`).
- `realm_tier` and `grade_tier` are per-series integer ladders. The series progression system defines what tier 1, 2, 3... mean; tier 0 is mortal or unawakened.
- The series calendar (Phase 4) defines how an in-world date maps to `t_day`.

## Machine block

```yaml pfs-fields
version: 1
fields:
  # Core
  type: { kind: text, enum: [world, faction, system, realm, technique, character, snapshot, heroine, decision, session, outline, schema], desc: "Note type; selects the schema doc" }
  status: { kind: text, enum: [idea, draft, proposed, canon, rejected, superseded], desc: "Canon ladder only; reserved" }
  schema_version: { kind: int, desc: "Version of the type schema the note was written against" }
  schema_for: { kind: text, desc: "Schema docs only: the type or topic the doc defines" }
  series: { kind: text, desc: "Series slug, not a link" }
  display_name: { kind: text, desc: "True display name; may carry tone marks or native script" }
  native_name: { kind: text, desc: "Name in native script" }
  aliases: { kind: aliases, desc: "Alternative names so wikilinks in any form resolve" }
  tags: { kind: tags, desc: "Obsidian tags" }
  cssclasses: { kind: list, desc: "Obsidian CSS classes" }
  sources: { kind: links, desc: "Decision notes (D-####) this note rests on" }
  area: { kind: text, desc: "Sub-area of a world, system or decision note, e.g. geography, economy, ladder" }
  affects: { kind: links, desc: "Notes this note changes or constrains" }
  # Progression
  progression_model: { kind: text, desc: "cultivation-realms, levels-classes, custom-cultivation, hybrid...; facets in Phase 3" }
  system_version: { kind: int, desc: "Version of the series progression system" }
  realm: { kind: text, desc: "Display name of the realm or level band; text, NOT a link" }
  realm_tier: { kind: int, desc: "0 = mortal/unawakened, 1 = first realm...; THE query field" }
  realm_stage: { kind: int, desc: "Sub-stage within the realm, 1-based" }
  realm_stage_label: { kind: text, desc: "Sub-stage label, e.g. Early, Peak" }
  realm_stage_count: { kind: int, desc: "Number of sub-stages in a realm" }
  level: { kind: int, desc: "Level; only for systems that show levels on the page" }
  path: { kind: text, desc: "Class, pathway or archetype" }
  physique: { kind: text, desc: "Special physique" }
  bloodline: { kind: text, desc: "Bloodline" }
  comprehension: { kind: text, desc: "Qualitative comprehension or talent (D-07); never an invented number" }
  grade: { kind: text, desc: "Grade label of a technique, treasure or physique" }
  grade_tier: { kind: int, desc: "Integer ordering of technique/treasure/physique grades" }
  technique_kind: { kind: text, desc: "Kind of technique, e.g. movement, attack, refinement" }
  power_rating: { kind: int, meta: true, desc: "AUTHOR-ONLY meta planning number for cross-genre comparison; never shown or referenced in-world (D-08)" }
  # Identity
  role: { kind: text, enum: [mc, heroine, rival, mentor, villain, supporting, minor], desc: "Story role" }
  sheet_detail: { kind: text, enum: [full, line], desc: "Full sheet or stat line (D-09)" }
  species: { kind: text, desc: "Species or race" }
  faction: { kind: link, desc: "Primary faction" }
  organization: { kind: link, desc: "Sect / guild / order / academy membership when distinct from the primary faction" }
  faction_kind: { kind: text, desc: "Kind of faction, e.g. sect, clan, empire, guild" }
  parent_faction: { kind: link, desc: "Faction this one belongs to" }
  affiliations: { kind: links, desc: "Other affiliations" }
  allies: { kind: links, desc: "Allies" }
  rivals: { kind: links, desc: "Rivals" }
  enemies: { kind: links, desc: "Enemies" }
  mentors: { kind: links, desc: "Mentors" }
  family: { kind: links, desc: "Family" }
  bonds: { kind: links, desc: "Bonds: companions, heroines, contracted beasts" }
  character: { kind: link, desc: "The character this note is about" }
  characters: { kind: links, desc: "Characters involved" }
  as_of: { kind: link, desc: "Head sheet -> the snapshot it currently matches" }
  # Time and story
  track: { kind: text, enum: [baseline, planned, actual], desc: "Snapshot track" }
  t_year: { kind: int, desc: "In-world year; may be negative" }
  t_day: { kind: int, desc: "Day within the in-world year, 0-999" }
  t_sort: { kind: int, desc: "t_year * 1000 + t_day" }
  t_label: { kind: text, desc: "Readable in-world date" }
  book: { kind: int, desc: "Book number" }
  chapter: { kind: int, desc: "Chapter in the book, 0-999; 0 = start of book" }
  story_sort: { kind: int, desc: "book * 1000 + chapter" }
  arc: { kind: text, desc: "Arc name" }
  precision: { kind: text, enum: [chapter, arc, book, year], desc: "How precise the placement is" }
  revision: { kind: int, desc: "Revision number of a snapshot" }
  supersedes: { kind: link, desc: "Note this one replaces" }
  realizes: { kind: link, desc: "Planned snapshot that an actual snapshot realizes" }
  # Heroine
  bond_stage: { kind: text, desc: "Bond stage label; stages defined by the relationship facet (Phase 3)" }
  bond_stage_rank: { kind: int, desc: "Integer ordering of bond stages" }
  # Decision and session
  decision_id: { kind: text, format: "^D-\\d{4}$", desc: "Decision identifier, D-####" }
  outcome: { kind: text, enum: [accepted, rejected, parked, revised], desc: "Promote verb recorded on a decision" }
  session_date: { kind: date, desc: "Real-world ISO date of the session" }
  mode: { kind: text, enum: [brainstorm, interview, roleplay, worldbuild, playtest, devils-advocate, outline, review, other], desc: "Session mode" }
  session: { kind: link, desc: "Session that produced a decision" }
  snapshot: { kind: link, desc: "Snapshot a session is grounded in" }
  decisions: { kind: links, desc: "Decisions a session produced" }
  # Outline
  outline_level: { kind: text, enum: [series, book, arc, chapter], desc: "Outline granularity" }
patterns:
  "stat_[a-z][a-z0-9_]*": { kind: int, desc: "series-declared numeric stat; exists ONLY when the series system quantifies stats on the page (LitRPG/gamelike). Never invent numbers for cultivation characters (D-07)" }
```

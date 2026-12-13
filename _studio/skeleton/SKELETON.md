---
type: schema
status: canon
schema_version: 1
schema_for: skeleton
---

# Series skeleton

## How it is used

Only `/pfs:new-series` reads this doc. Claude substitutes `{{slug}}`, `{{title}}`, `{{logline}}` and `{{date}}` (the real-world ISO date, `YYYY-MM-DD`) in each body below, then Writes each file with the Write tool so the frontmatter lint checks it. The `dashboard.base` body is raw Bases YAML with no frontmatter; it is written as-is after substitution.

The dashboard's `Heroine roadmap` view lists heroines in story order. Without Bases, the same view is `node scripts/canon-query.mjs roadmap --series <slug>`. An older series dashboard gets the view only if the author asks. The `Outlines` view lists outline notes in story order; an older series dashboard gets it only if the author asks.

The double braces are placeholders, not Templater syntax. Inside YAML double quotes, a `"` in the title or logline is written as `\"`.

The bodies are fenced, not real files, so a placeholder CLAUDE.md never lazy-loads as instructions and the template notes never appear in Obsidian, Bases or the lint.

## Folders

```text series-folders
sessions
decisions
parking
world
system
cast
heroines
story
plans
```

Each folder except `parking/` gets an empty `.gitkeep` (written with Write), because git does not track empty folders. `parking/` gets `PARKING.md`. `heroines/` holds heroine notes, `story/` holds the premise note. `plans/` holds outline notes (series, book and arc).

`queries/` is not in the folder list: writing `queries/as-of.md` creates it, so it gets no `.gitkeep`. `dashboard.base` sits in the series root.

## Files

````md series-file STATE.md
---
type: state
status: canon
schema_version: 1
series: {{slug}}
display_name: "{{title}}"
logline: "{{logline}}"
phase: premise
facets: []
tone: unset
heat: unset
heroine_pacing: unset
primary_axis: unset
gate_g1: not-started
gate_g2: not-started
gate_g3: not-started
gate_g4: not-started
gate_g5: not-started
gate_g6: not-started
last_decision: ""
open_questions: 0
created: {{date}}
---
# {{title}}: series state

## Composition

Facets, tone and primary axis: unset. Heat and heroine pacing: unset. Set them with /pfs:promote --direct set composition (menu in _studio/STUDIO.md). Once set they are canon and change only through /pfs:promote.

## Established

(none yet; `/pfs:promote` adds one line per accepted decision)

## Open questions

(none yet)

## Parking lot

See [[series/{{slug}}/parking/PARKING|PARKING]]. Parked ideas are not canon and do not count toward readiness gates.

## Overrides

(none)

## Next step

World before plot: start with the core fantasy of the world.
````

````md series-file CLAUDE.md
# {{title}} (series `{{slug}}`)

Series-local pointers. The always-loaded rules in `.claude/rules/pfs-core.md` still apply.

## Read first

- `series/{{slug}}/STATE.md`: composition, phase, gates, open questions, latest decision. It is canon; change it only through `/pfs:promote`.

## Canon

- Only notes with `status: canon` bind. Session notes are drafts. Parked ideas in `parking/` are not canon.
- Every canon edit cites its decision in `sources`. Decisions live in `decisions/` as `{{slug}}-D-####-<topic>.md` and are never deleted.
- Never edit canon without the author's go-ahead.

## Folders

- `sessions/`: dialogue logs with numbered proposals (grammar in `_studio/schemas/session.md`)
- `decisions/`: one decision note per ruling
- `parking/`: early plot ideas and heroine concepts; index `parking/PARKING.md`
- `world/`, `system/`, `cast/`, `heroines/`, `story/`: content notes
- `plans/`: outline notes (series, book and arc)

## Links

- Link fixed files by path: `[[series/{{slug}}/STATE|STATE]]`.
- Link decisions by full basename: `[[{{slug}}-D-0001-<topic>]]`.
````

````md series-file parking/PARKING.md
# Parking lot

Ideas parked for later. Nothing here is canon, and nothing here counts toward readiness gates or the world-first order. Un-park an idea through `/pfs:promote`.

```base
filters:
  and:
    - file.inFolder("series/{{slug}}/parking")
    - 'type == "parking"'
views:
  - type: table
    name: Parked ideas
    order:
      - file.name
      - idea_kind
      - status
      - sources
```

Without Obsidian, the parked ideas are the plain notes in this folder.
````

````md series-file dashboard.base
filters:
  and:
    - file.inFolder("series/{{slug}}")
views:
  - type: table
    name: Cast by tier
    filters:
      and:
        - 'type == "character"'
    groupBy:
      property: note.realm_tier
      direction: DESC
    order: [file.name, role, sheet_detail, realm, realm_stage_label, faction, as_of, t_label]
  - type: table
    name: Latest snapshots
    filters:
      and:
        - 'type == "character"'
    sort:
      - property: t_sort
        direction: DESC
    order: [file.name, as_of, t_label, realm, realm_tier, needs_review]
  - type: table
    name: Snapshot archive
    filters:
      and:
        - 'type == "snapshot"'
    groupBy:
      property: note.character
      direction: ASC
    sort:
      - property: t_sort
        direction: DESC
      - property: revision
        direction: DESC
    order: [file.name, track, status, t_label, book, chapter, realm, realm_tier, revision, supersedes]
  - type: table
    name: Relationships
    filters:
      and:
        - 'type == "character"'
    order: [file.name, faction, organization, affiliations, allies, rivals, enemies, mentors, family, bonds]
  - type: table
    name: Gates and open questions
    filters:
      and:
        - 'type == "state"'
    order: [file.name, phase, gate_g1, gate_g2, gate_g3, gate_g4, gate_g5, gate_g6, open_questions, last_decision]
  - type: table
    name: Heroine roadmap
    filters:
      and:
        - 'type == "heroine"'
    sort:
      - property: story_sort
        direction: ASC
    order: [file.name, character, status, story_sort, book, chapter, arc, bond_at_1, bond_at_2, bond_at_3, bond_at_4, bond_at_5, heroine_pacing]
  - type: table
    name: Outlines
    filters:
      and:
        - 'type == "outline"'
    sort:
      - property: story_sort
        direction: ASC
    order: [file.name, outline_level, status, book, chapter, arc, story_sort, covers, needs_review]
````

````md series-file queries/as-of.md
---
type: query
status: draft
schema_version: 1
series: {{slug}}
query_year: 1
query_day:
query_realm_tier:
query_track: canon
---
# As-of query

## How to use

Edit the inputs in Properties:

- `query_year` (required): the in-world year to ask about.
- `query_day`: 0-based day of that year; empty = end of that year.
- `query_realm_tier`: only characters at this `realm_tier`; empty = every tier.
- `query_track`: `canon` = baseline + actual snapshots (the facts); `planned` = baseline + planned snapshots (the plan's trajectory).

Each character is shown from their latest snapshot at or before that time; superseded revisions never count (D-23). A character with no snapshot in that track (for example a stat-line character, D-07) is shown from the head sheet, marked `(head sheet)`, when the head sheet's time is at or before the query time; otherwise they are skipped. In canon mode only canon head sheets count; planned mode also shows draft and proposed sheets.

Copy this note to save a query (check the new name with `node scripts/canon-query.mjs check-name --name <basename>`). DataviewJS must be enabled (Settings -> Dataview -> Enable JavaScript Queries).

```dataviewjs
const q = dv.current();
if (!q || typeof q.query_year !== 'number') {
  dv.paragraph('Set query_year (and optionally query_day, query_realm_tier, query_track) in Properties.');
} else {
  const dir = q.file.folder.replace(/\/queries$/, '');
  const cutoff = q.query_year * 1000 + (typeof q.query_day === 'number' ? q.query_day : 999);
  const planned = q.query_track === 'planned';
  const tracks = planned ? ['baseline', 'planned'] : ['baseline', 'actual'];
  const heads = planned ? ['canon', 'proposed', 'draft'] : ['canon'];
  const key = (l) => (l && l.path ? l.path : String(l ?? ''));
  const pages = dv.pages(`"${dir}/cast"`).array();
  const snaps = pages.filter((p) => p.type === 'snapshot' && tracks.includes(p.track)
    && Number.isInteger(p.t_sort) && !['rejected', 'superseded'].includes(p.status)
    && (planned || p.status === 'canon'));
  const gone = new Set(snaps.map((s) => (s.supersedes && s.supersedes.path) || null).filter(Boolean));
  const rank = (s) => (s.track === 'baseline' ? 0 : 1) * 1000 + (Number.isInteger(s.revision) ? s.revision : 1);
  const best = new Map();
  for (const s of snaps) {
    if (gone.has(s.file.path) || s.t_sort > cutoff) continue;
    const k = key(s.character);
    const b = best.get(k);
    if (!b || s.t_sort > b.t_sort || (s.t_sort === b.t_sort && rank(s) > rank(b))) best.set(k, s);
  }
  const rows = [];
  for (const c of pages.filter((p) => p.type === 'character' && heads.includes(p.status))) {
    const s = best.get(c.file.path);
    const src = s || (Number.isInteger(c.t_sort) && c.t_sort <= cutoff ? c : null);
    if (!src) continue;
    if (typeof q.query_realm_tier === 'number' && src.realm_tier !== q.query_realm_tier) continue;
    rows.push({ name: c.file.name, cells: [c.file.link, src.realm, src.realm_tier, src.t_label, s ? s.file.link : '(head sheet)'] });
  }
  const tier = (r) => (typeof r.cells[2] === 'number' ? r.cells[2] : -Infinity);
  rows.sort((a, b) => tier(b) - tier(a) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  dv.table(['Character', 'Realm', 'Tier', 'As of', 'Source'], rows.map((r) => r.cells));
}
```

## Without Dataview

Ask Claude, or run `node scripts/canon-query.mjs as-of --series {{slug}} --year <Y> [--day <D>] [--realm-tier <n>] [--track planned]`. Both use the same rule.
````

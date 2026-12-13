---
type: query
status: draft
schema_version: 1
series: uat-outline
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

Ask Claude, or run `node scripts/canon-query.mjs as-of --series uat-outline --year <Y> [--day <D>] [--realm-tier <n>] [--track planned]`. Both use the same rule.

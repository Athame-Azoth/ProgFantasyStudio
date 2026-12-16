// snapshot-diff.mjs - pure snapshot parsing, table row diffing, and formatting (TLS-02).
// Read-only: nothing here writes files.

import fs from 'node:fs';
import path from 'node:path';
import { readNote, walkMarkdown, readActive } from './canon.mjs';
import { linkTarget } from './cast.mjs';

export const PROGRESSION_KEYS = [
  'realm', 'realm_tier', 'realm_stage', 'realm_stage_label', 'level', 'path',
  'physique', 'bloodline', 'comprehension',
  'grade', 'grade_tier', 'spirit_root', 'profession_rank', 'digestion', 'floor',
  'element', 'corruption', 'bond_stage', 'bond_stage_rank',
  'power_rating',
  'species', 'role',
];

export const RELATIONSHIP_KEYS = [
  'faction', 'organization', 'affiliations', 'allies', 'rivals', 'enemies', 'mentors', 'family', 'bonds',
];

export const AXIS_KEYS = [
  'track', 't_year', 't_day', 't_sort', 't_label',
  'book', 'chapter', 'story_sort', 'precision',
  'revision', 'supersedes', 'realizes', 'status',
];

const LINK_AXIS_KEYS = new Set(['supersedes', 'realizes']);
const OTHER_SECTIONS = ['Condition and goals (as of this point)', "Knows / doesn't know"];

const lf = (text) => String(text ?? '').replace(/\r\n/g, '\n');
const stripMd = (name) => String(name).replace(/\.md$/i, '');
const asList = (v) => (v === null || v === undefined ? [] : Array.isArray(v) ? v : [v]);
const normVal = (v) => (v === undefined ? null : v);
const isFiniteNum = (v) => typeof v === 'number' && Number.isFinite(v);

// A section holding only "None recorded.", "None yet.", "None." or a "(none ...)" note is empty.
// Prose that merely starts with "None" is content.
const PLACEHOLDER = /^(?:[-*]\s+)?(?:none(?: recorded| yet)?|\(none\b[^()]*\))\.?$/i;
const sectionText = (text) => {
  const s = String(text ?? '').trim();
  return PLACEHOLDER.test(s) ? '' : s;
};

/** Extract `## <Heading>` sections into `{ heading: content }` preserving order. */
export function parseSections(body) {
  const out = {};
  const lines = lf(body).split('\n');
  let current = null;
  let buf = [];
  let inFence = false;

  const flush = () => {
    if (current !== null) out[current] = [out[current], buf.join('\n').trim()].filter(Boolean).join('\n');
  };

  for (const line of lines) {
    if (/^```/.test(line.trimStart())) inFence = !inFence;
    if (!inFence && line.startsWith('## ')) {
      flush();
      current = line.slice(3).trim();
      buf = [];
    } else if (current !== null) {
      buf.push(line);
    }
  }
  flush();
  return out;
}

function splitTableRow(line) {
  const s = line.trim();
  const cells = [];
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '\\' && s[i + 1] === '|') {
      cur += '\\|';
      i++;
    } else if (ch === '|') {
      cells.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur);
  if (s.startsWith('|')) cells.shift();
  if (s.endsWith('|') && !s.endsWith('\\|')) cells.pop();
  return cells.map((c) => c.trim());
}

const isSeparatorRow = (cells) => cells.length > 0 && cells.every((c) => /^:?-{1,}:?$/.test(c));
const hasPipe = (line) => /(^|[^\\])\|/.test(line);

/** Split `text` into every Markdown table plus the lines that belong to none. */
function splitTables(text) {
  const lines = lf(text).split('\n');
  const tables = [];
  const rest = [];
  for (let i = 0; i < lines.length; i++) {
    const hdrLine = lines[i].trim();
    const sepLine = (lines[i + 1] ?? '').trim();
    if (!hasPipe(hdrLine) || !hasPipe(sepLine) || !isSeparatorRow(splitTableRow(sepLine))) {
      rest.push(lines[i]);
      continue;
    }
    const headers = splitTableRow(hdrLine);
    const rows = [];
    let j = i + 2;
    for (; j < lines.length; j++) {
      const rowLine = lines[j].trim();
      if (!rowLine || !hasPipe(rowLine)) break;
      const cells = splitTableRow(rowLine);
      if (isSeparatorRow(cells)) continue;
      const record = {};
      for (let k = 0; k < headers.length; k++) {
        record[headers[k]] = cells[k] ?? '';
      }
      rows.push(record);
    }
    tables.push({ headers, rows });
    i = j - 1;
  }
  return { tables, rest: rest.join('\n') };
}

/** Extract the first Markdown table from `text` into `{ headers, rows }`, skipping separator rows. */
export function parseMarkdownTable(text) {
  return splitTables(text).tables[0] ?? { headers: [], rows: [] };
}

function indexRows(table) {
  const keyCol = table.headers[0];
  const map = new Map();
  const seen = new Map();
  for (const row of table.rows) {
    const base = String(row[keyCol] ?? '').trim();
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    const key = n === 1 ? base : `${base} (#${n})`;
    map.set(key, row);
  }
  return map;
}

function diffTables(tableA, tableB) {
  const mapA = indexRows(tableA);
  const mapB = indexRows(tableB);
  const cols = [...tableA.headers, ...tableB.headers.filter((h) => !tableA.headers.includes(h))];
  const keyColA = tableA.headers[0];
  const keyColB = tableB.headers[0];

  const added = [];
  const removed = [];
  const changed = [];

  for (const [key, rowA] of mapA) {
    if (!mapB.has(key)) {
      removed.push({ key, row: rowA });
      continue;
    }
    const rowB = mapB.get(key);
    const changes = [];
    for (const col of cols) {
      if (col === keyColA && col === keyColB) continue;
      const before = rowA[col] ?? '';
      const after = rowB[col] ?? '';
      if (before !== after) changes.push({ column: col, before, after });
    }
    if (changes.length) changed.push({ key, before: rowA, after: rowB, changes });
  }
  for (const [key, rowB] of mapB) {
    if (!mapA.has(key)) added.push({ key, row: rowB });
  }
  return { added, removed, changed };
}

function diffLines(textA, textB) {
  const linesA = lf(textA).split('\n').map((l) => l.trim()).filter(Boolean);
  const linesB = lf(textB).split('\n').map((l) => l.trim()).filter(Boolean);

  const count = (arr) => {
    const m = new Map();
    for (const item of arr) m.set(item, (m.get(item) ?? 0) + 1);
    return m;
  };
  const remA = count(linesA);
  const remB = count(linesB);

  const added = [];
  for (const l of linesB) {
    const n = remA.get(l) ?? 0;
    if (n > 0) remA.set(l, n - 1);
    else added.push(l);
  }
  const removed = [];
  for (const l of linesA) {
    const n = remB.get(l) ?? 0;
    if (n > 0) remB.set(l, n - 1);
    else removed.push(l);
  }
  return { added, removed };
}

// Tables sharing a first column (the row key) are compared as one, so each row finds its counterpart.
function groupTables(tables) {
  const groups = new Map();
  for (const { headers, rows } of tables) {
    const g = groups.get(headers[0]) ?? { headers: [], rows: [] };
    g.headers.push(...headers.filter((h) => !g.headers.includes(h)));
    g.rows.push(...rows);
    groups.set(headers[0], g);
  }
  return groups;
}

// Table mode: both sides have tables, or one has tables and the other is empty. Otherwise lines.
// In table mode the text outside the tables is line-diffed into `lines`, so nothing is dropped.
function diffSection(textA, textB) {
  const a = sectionText(textA);
  const b = sectionText(textB);
  const aEmpty = !a;
  const bEmpty = !b;
  if (aEmpty && bEmpty) return { mode: 'none', added: [], removed: [], changed: [] };

  const left = splitTables(a);
  const right = splitTables(b);
  const hasA = left.tables.length > 0;
  const hasB = right.tables.length > 0;

  if (!((hasA && hasB) || (hasA && bEmpty) || (hasB && aEmpty))) {
    const { added, removed } = diffLines(a, b);
    return { mode: 'lines', added, removed, changed: [] };
  }

  const groupsA = groupTables(left.tables);
  const groupsB = groupTables(right.tables);
  const out = { mode: 'table', added: [], removed: [], changed: [] };
  for (const key of new Set([...groupsA.keys(), ...groupsB.keys()])) {
    const ga = groupsA.get(key) ?? { headers: groupsB.get(key).headers, rows: [] };
    const gb = groupsB.get(key) ?? { headers: ga.headers, rows: [] };
    const d = diffTables(ga, gb);
    out.added.push(...d.added);
    out.removed.push(...d.removed);
    out.changed.push(...d.changed);
  }
  const lines = diffLines(left.rest, right.rest);
  if (lines.added.length || lines.removed.length) out.lines = lines;
  return out;
}

function diffScalarKeys(keys, fmA, fmB, { normalizeLink = false } = {}) {
  const out = [];
  for (const key of keys) {
    const rawA = fmA[key];
    const rawB = fmB[key];
    const before = normalizeLink ? linkTarget(rawA) : normVal(rawA);
    const after = normalizeLink ? linkTarget(rawB) : normVal(rawB);
    if (before === null && after === null) continue;
    if (JSON.stringify(before) === JSON.stringify(after)) continue;
    const entry = { key, before, after };
    if (isFiniteNum(before) && isFiniteNum(after)) entry.delta = after - before;
    out.push(entry);
  }
  return out;
}

function snapMeta(snap, fallback) {
  const fm = snap?.fm ?? {};
  const label = snap?.basename ?? (snap?.rel ? stripMd(snap.rel.split('/').pop()) : null) ?? fallback;
  return {
    label,
    rel: snap?.rel ?? null,
    character: linkTarget(fm.character),
    track: fm.track ?? null,
    t_year: fm.t_year ?? null,
    t_day: fm.t_day ?? null,
    t_sort: fm.t_sort ?? null,
    t_label: fm.t_label ?? null,
    book: fm.book ?? null,
    chapter: fm.chapter ?? null,
    story_sort: fm.story_sort ?? null,
    precision: fm.precision ?? null,
    revision: fm.revision ?? null,
    status: fm.status ?? null,
    realizes: linkTarget(fm.realizes),
    supersedes: linkTarget(fm.supersedes),
  };
}

/** Compare two snapshot objects `{ rel?, basename?, fm, body }` purely. */
export function diffSnapshots(snapA, snapB) {
  const fmA = snapA?.fm ?? {};
  const fmB = snapB?.fm ?? {};
  const from = snapMeta(snapA, 'snapA');
  const to = snapMeta(snapB, 'snapB');

  const warnings = [];
  const sameCharacter = from.character === to.character;
  if (!sameCharacter) {
    warnings.push(`snapshots belong to different characters: ${from.character ?? '(none)'} vs ${to.character ?? '(none)'}`);
  }

  const axes = [
    ...diffScalarKeys(AXIS_KEYS.filter((k) => !LINK_AXIS_KEYS.has(k)), fmA, fmB),
    ...diffScalarKeys(AXIS_KEYS.filter((k) => LINK_AXIS_KEYS.has(k)), fmA, fmB, { normalizeLink: true }),
  ];
  const progression = diffScalarKeys(PROGRESSION_KEYS, fmA, fmB);

  const statKeys = [...new Set([
    ...Object.keys(fmA).filter((k) => k.startsWith('stat_')),
    ...Object.keys(fmB).filter((k) => k.startsWith('stat_')),
  ])].sort();
  const statFm = diffScalarKeys(statKeys, fmA, fmB);

  const secA = parseSections(snapA?.body ?? '');
  const secB = parseSections(snapB?.body ?? '');

  const statSec = diffSection(secA['Stat block'], secB['Stat block']);
  const stats = {
    frontmatter: statFm,
    table: statSec.mode === 'table'
      ? { added: statSec.added, removed: statSec.removed, changed: statSec.changed }
      : { added: [], removed: [], changed: [] },
    ...(statSec.mode === 'lines' ? { lines: { added: statSec.added, removed: statSec.removed } } : {}),
    ...(statSec.lines ? { lines: statSec.lines } : {}),
  };

  const abilities = diffSection(secA['Techniques / Skills'], secB['Techniques / Skills']);
  const equipment = diffSection(secA['Equipment / Treasures'], secB['Equipment / Treasures']);

  const relFields = [];
  for (const field of RELATIONSHIP_KEYS) {
    const listA = [...new Set(asList(fmA[field]).map(linkTarget).filter(Boolean))];
    const listB = [...new Set(asList(fmB[field]).map(linkTarget).filter(Boolean))];
    const setA = new Set(listA);
    const setB = new Set(listB);
    const added = listB.filter((x) => !setA.has(x));
    const removed = listA.filter((x) => !setB.has(x));
    if (added.length || removed.length) relFields.push({ field, added, removed });
  }
  const relationships = {
    fields: relFields,
    body: diffSection(secA['Relationships'], secB['Relationships']),
  };

  const sections = [];
  for (const heading of OTHER_SECTIONS) {
    const textA = sectionText(secA[heading]);
    const textB = sectionText(secB[heading]);
    if (textA === textB) continue;
    const { added, removed } = diffLines(textA, textB);
    if (added.length || removed.length) sections.push({ heading, before: textA, after: textB, added, removed });
  }

  return {
    from,
    to,
    sameCharacter,
    axes,
    progression,
    stats,
    abilities,
    equipment,
    relationships,
    sections,
    warnings,
  };
}

const fmtVal = (v) => (v === null || v === undefined || v === '' ? '(none)' : typeof v === 'string' ? v : JSON.stringify(v));
const fmtRow = (row) => Object.entries(row).slice(1).filter(([, v]) => v !== '').map(([k, v]) => `${k}=${v}`).join(', ') || '(empty)';

function formatMeta(m) {
  const parts = [];
  if (m.character) parts.push(`character="${m.character}"`);
  if (m.track) parts.push(`track=${m.track}`);
  if (m.t_sort !== null) parts.push(`t=${m.t_sort}${m.t_label ? ` "${m.t_label}"` : ''}`);
  if (m.book !== null && m.chapter !== null) parts.push(`b${String(m.book).padStart(2, '0')}c${String(m.chapter).padStart(3, '0')}`);
  if (m.revision !== null) parts.push(`r${m.revision}`);
  if (m.realizes) parts.push(`realizes=${m.realizes}`);
  if (m.supersedes) parts.push(`supersedes=${m.supersedes}`);
  return parts.length ? ` (${parts.join(', ')})` : '';
}

function pushSectionDiff(lines, prefix, sec) {
  if (sec.mode === 'table') {
    for (const r of sec.added) lines.push(`${prefix} + ${r.key}: ${fmtRow(r.row)}`);
    for (const r of sec.removed) lines.push(`${prefix} - ${r.key}: ${fmtRow(r.row)}`);
    for (const r of sec.changed) {
      const cols = r.changes.map((c) => `${c.column} ${fmtVal(c.before)} -> ${fmtVal(c.after)}`).join(', ');
      lines.push(`${prefix} ~ ${r.key}: ${cols}`);
    }
    if (sec.lines) pushSectionDiff(lines, prefix, { mode: 'lines', ...sec.lines });
  } else if (sec.mode === 'lines') {
    for (const l of sec.added) lines.push(`${prefix} + ${l}`);
    for (const l of sec.removed) lines.push(`${prefix} - ${l}`);
  }
}

function sectionChangeCount(sec) {
  return (sec.added?.length ?? 0) + (sec.removed?.length ?? 0) + (sec.changed?.length ?? 0)
    + (sec.lines ? sectionChangeCount(sec.lines) : 0);
}

/** Format a diff object into concise, scannable lines. */
export function formatSnapshotDiff(diff) {
  const lines = [
    `FROM ${diff.from.label}${formatMeta(diff.from)}`,
    `TO ${diff.to.label}${formatMeta(diff.to)}`,
  ];

  for (const a of diff.axes) lines.push(`AXES ${a.key}: ${fmtVal(a.before)} -> ${fmtVal(a.after)}`);

  for (const p of diff.progression) {
    const d = p.delta !== undefined ? ` (${p.delta >= 0 ? '+' : ''}${p.delta})` : '';
    lines.push(`PROGRESSION ${p.key}: ${fmtVal(p.before)} -> ${fmtVal(p.after)}${d}`);
  }

  for (const s of diff.stats.frontmatter) {
    const d = s.delta !== undefined ? ` (${s.delta >= 0 ? '+' : ''}${s.delta})` : '';
    lines.push(`STATS ${s.key}: ${fmtVal(s.before)} -> ${fmtVal(s.after)}${d}`);
  }
  pushSectionDiff(lines, 'STATS', { mode: 'table', ...diff.stats.table });
  if (diff.stats.lines) pushSectionDiff(lines, 'STATS', { mode: 'lines', ...diff.stats.lines });

  pushSectionDiff(lines, 'ABILITIES', diff.abilities);
  pushSectionDiff(lines, 'EQUIPMENT', diff.equipment);

  for (const rf of diff.relationships.fields) {
    for (const x of rf.added) lines.push(`RELATIONSHIPS ${rf.field} + ${x}`);
    for (const x of rf.removed) lines.push(`RELATIONSHIPS ${rf.field} - ${x}`);
  }
  pushSectionDiff(lines, 'RELATIONSHIPS', diff.relationships.body);

  for (const sec of diff.sections) {
    for (const l of sec.added) lines.push(`OTHER ${sec.heading} + ${l}`);
    for (const l of sec.removed) lines.push(`OTHER ${sec.heading} - ${l}`);
  }

  for (const w of diff.warnings) lines.push(`WARN ${w}`);

  const total = diff.progression.length
    + diff.stats.frontmatter.length
    + sectionChangeCount(diff.stats.table)
    + (diff.stats.lines ? sectionChangeCount(diff.stats.lines) : 0)
    + sectionChangeCount(diff.abilities)
    + sectionChangeCount(diff.equipment)
    + diff.relationships.fields.reduce((n, f) => n + f.added.length + f.removed.length, 0)
    + sectionChangeCount(diff.relationships.body)
    + diff.sections.length;

  lines.push(total === 0 ? 'DIFF no changes' : `DIFF ${total} change(s)`);
  return lines;
}

const isFile = (p) => {
  try { return fs.statSync(p).isFile(); } catch { return false; }
};

/** Resolve a snapshot reference by file path (cwd or root) or basename inside series/<slug>/cast/<char>/snapshots/. */
export function resolveSnapshot(ref, { root, cwd = process.cwd(), series = null } = {}) {
  let abs = null;
  let rel = null;

  const cwdCandidate = path.resolve(cwd, ref);
  const rootCandidate = path.resolve(root, ref);
  if (isFile(cwdCandidate)) {
    abs = cwdCandidate;
  } else if (isFile(rootCandidate)) {
    abs = rootCandidate;
  } else if (!/[\\/]/.test(ref)) {
    const slug = series ?? readActive(root).slug;
    if (!slug) return { snapshot: null, error: `no active series to resolve snapshot basename: ${ref}` };
    const target = stripMd(ref).toLowerCase();
    const all = walkMarkdown(root, `series/${slug}/cast`).filter((r) => r.includes('/snapshots/'));
    const matches = all.filter((r) => stripMd(r.split('/').pop()).toLowerCase() === target);
    if (matches.length > 1) return { snapshot: null, error: `ambiguous snapshot basename "${ref}": ${matches.join(', ')}` };
    if (matches.length === 1) {
      rel = matches[0];
      abs = path.join(root, ...rel.split('/'));
    }
  }

  if (!abs) return { snapshot: null, error: `snapshot not found: ${ref}` };
  if (!rel) {
    const r = path.relative(root, abs).replace(/\\/g, '/');
    rel = r.startsWith('..') ? ref.replace(/\\/g, '/') : r;
  }
  const { fm, body } = readNote(fs.readFileSync(abs, 'utf8'));
  if (fm.type !== 'snapshot') return { snapshot: null, error: `not a snapshot note: ${ref} (type=${fm.type ?? 'none'})` };
  return { snapshot: { rel, basename: stripMd(path.basename(abs)), fm, body }, error: null };
}

// cast.mjs - pure cast helpers: snapshot names, revisions, cast loading, as-of resolution,
// head-sheet sync, relationship mirrors, cast hints and STATE open_questions drift.
// Read-only: nothing here writes files.

import fs from 'node:fs';
import path from 'node:path';
import { readNote, walkMarkdown, listOpenQuestions } from './canon.mjs';

export const TRACKS = ['baseline', 'planned', 'actual'];

const SNAPSHOT_RE = /^([a-z0-9][a-z0-9-]*)_y(n?)(\d{4})d(\d{3})_b(\d{2})c(\d{3})_(baseline|planned|actual)(?:_r(\d+))?(?:\.md)?$/;

const stripMd = (name) => String(name).replace(/\.md$/i, '');
const pad = (n, width) => String(n).padStart(width, '0');

/** Character name -> filename slug: lowercase, non [a-z0-9] runs -> '-', trimmed. Throws on empty. */
export function charSlug(name) {
  const slug = String(name ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (!slug) throw new RangeError(`cannot build a slug from name: ${JSON.stringify(name)}`);
  return slug;
}

function checkInt(label, v, min, max) {
  if (!Number.isInteger(v) || v < min || v > max) throw new RangeError(`${label} must be an integer ${min}..${max}: ${v}`);
}

/** Snapshot basename (with .md): <slug>_y<YYYY>d<DDD>_b<BB>c<CCC>_<track>[_r<N>].md; negative years use `yn`. */
export function snapshotFileName({ name, year, day, book, chapter, track, revision }) {
  checkInt('year', year, -9999, 9999);
  checkInt('day', day, 0, 999);
  checkInt('book', book, 0, 99);
  checkInt('chapter', chapter, 0, 999);
  if (!TRACKS.includes(track)) throw new RangeError(`track must be one of ${TRACKS.join(', ')}: ${track}`);
  if (revision !== undefined && revision !== null && (!Number.isInteger(revision) || revision < 1)) {
    throw new RangeError(`revision must be an integer >= 1: ${revision}`);
  }
  const y = year < 0 ? `yn${pad(-year, 4)}` : `y${pad(year, 4)}`;
  const r = Number.isInteger(revision) && revision >= 2 ? `_r${revision}` : '';
  return `${charSlug(name)}_${y}d${pad(day, 3)}_b${pad(book, 2)}c${pad(chapter, 3)}_${track}${r}.md`;
}

/** Parse a snapshot basename (`.md` optional) or return null. */
export function parseSnapshotName(basename) {
  const m = SNAPSHOT_RE.exec(String(basename));
  if (!m) return null;
  const abs = Number(m[3]);
  return {
    slug: m[1],
    year: m[2] ? -abs : abs,
    day: Number(m[4]),
    book: Number(m[5]),
    chapter: Number(m[6]),
    track: m[7],
    revision: m[8] ? Number(m[8]) : 1,
  };
}

/** Vault-relative snapshot folder for a character. */
export function snapshotFolder(slug, name) {
  return `series/${slug}/cast/${name}/snapshots`;
}

/** Next revision for `base` (no _rN, no .md) given existing basenames. */
export function nextRevision(existingBasenames, base) {
  let max = 0;
  for (const raw of existingBasenames) {
    const n = stripMd(raw);
    if (n === base) {
      max = Math.max(max, 1);
      continue;
    }
    if (n.startsWith(`${base}_r`)) {
      const tail = n.slice(base.length + 2);
      if (/^\d+$/.test(tail)) max = Math.max(max, Number(tail));
    }
  }
  if (max === 0) return { revision: 1, fileName: `${base}.md`, supersedes: null };
  const next = max + 1;
  return { revision: next, fileName: `${base}_r${next}.md`, supersedes: max === 1 ? base : `${base}_r${max}` };
}

/** Link or path -> basename target (no alias, heading, folder or .md); null for empty. */
export function linkTarget(v) {
  if (v === null || v === undefined || v === '') return null;
  let s = String(v).trim();
  if (s.startsWith('[[')) s = s.slice(2);
  if (s.endsWith(']]')) s = s.slice(0, -2);
  s = s.split('|')[0].split('#')[0];
  s = s.split('/').pop();
  s = stripMd(s).trim();
  return s || null;
}

/** Cutoff t_sort for a year (and optional day; end of year when absent). */
export function cutoffFor({ year, day }) {
  return year * 1000 + (Number.isInteger(day) ? day : 999);
}

/** Head sheets and snapshots under series/<slug>/cast. */
export function loadCast(root, slug) {
  const characters = [];
  const snapshots = [];
  for (const rel of walkMarkdown(root, `series/${slug}/cast`)) {
    const { fm, body } = readNote(fs.readFileSync(path.join(root, ...rel.split('/')), 'utf8'));
    const base = stripMd(rel.split('/').pop());
    if (fm.type === 'character') characters.push({ rel, name: base, fm, body });
    else if (fm.type === 'snapshot') snapshots.push({ rel, basename: base, fm, body });
  }
  return { characters, snapshots };
}

// Snapshot rank at equal t_sort: actual over baseline/planned, then higher revision (default 1).
const snapRank = (s) => (s.fm.track === 'baseline' ? 0 : 1) * 1000 + (Number.isInteger(s.fm.revision) ? s.fm.revision : 1);
/** True when snapshot s outranks b: later t_sort, then snapRank. */
const isNewer = (s, b) => s.fm.t_sort > b.fm.t_sort || (s.fm.t_sort === b.fm.t_sort && snapRank(s) > snapRank(b));

/**
 * The one liveness rule: snapshots on `tracks` with an integer t_sort, not rejected or superseded
 * (and canon when canonOnly), minus every snapshot named in one of those snapshots' `supersedes`.
 */
export function activeSnapshots(snapshots, tracks, { canonOnly = false } = {}) {
  const snaps = snapshots.filter((s) => s.fm.type === 'snapshot'
    && tracks.includes(s.fm.track)
    && Number.isInteger(s.fm.t_sort)
    && !['rejected', 'superseded'].includes(s.fm.status)
    && (!canonOnly || s.fm.status === 'canon'));
  const gone = new Set(snaps.map((s) => linkTarget(s.fm.supersedes)).filter((x) => x !== null));
  return snaps.filter((s) => !gone.has(s.basename));
}

// Mirrored by the dataviewjs block in _studio/skeleton/SKELETON.md (queries/as-of.md); change both together.
export function resolveAsOf({ characters, snapshots, cutoff, track = 'canon', realmTier = null, character = null }) {
  const planned = track === 'planned';
  const tracks = planned ? ['baseline', 'planned'] : ['baseline', 'actual'];
  const heads = planned ? ['canon', 'proposed', 'draft'] : ['canon'];
  const best = new Map();
  for (const s of activeSnapshots(snapshots, tracks, { canonOnly: !planned })) {
    if (s.fm.t_sort > cutoff) continue;
    const key = linkTarget(s.fm.character);
    const b = best.get(key);
    if (!b || isNewer(s, b)) best.set(key, s);
  }
  const rows = [];
  for (const c of characters) {
    if (c.fm.type !== 'character' || !heads.includes(c.fm.status)) continue;
    const s = best.get(c.name);
    const src = s ? s.fm : (Number.isInteger(c.fm.t_sort) && c.fm.t_sort <= cutoff ? c.fm : null);
    if (!src) continue;
    if (Number.isInteger(realmTier) && src.realm_tier !== realmTier) continue;
    if (character && c.name !== character) continue;
    rows.push({
      character: c.name,
      source: s ? 'snapshot' : 'head',
      snapshot: s ? s.basename : null,
      track: s ? s.fm.track : null,
      realm: src.realm ?? null,
      realm_tier: src.realm_tier ?? null,
      t_sort: src.t_sort ?? null,
      t_label: src.t_label ?? null,
    });
  }
  const num = (v) => typeof v === 'number' && Number.isFinite(v);
  rows.sort((a, b) => {
    const an = num(a.realm_tier);
    const bn = num(b.realm_tier);
    if (an && bn && a.realm_tier !== b.realm_tier) return b.realm_tier - a.realm_tier;
    if (an !== bn) return an ? -1 : 1;
    if (a.character < b.character) return -1;
    if (a.character > b.character) return 1;
    return 0;
  });
  return rows;
}

/** One ASOF line per row; ['ASOF none'] when empty. */
export function formatAsOf(rows) {
  if (!rows.length) return ['ASOF none'];
  return rows.map((r) => `ASOF ${r.character} tier=${r.realm_tier} realm="${r.realm}" t=${r.t_sort} ${r.t_label} <- ${r.snapshot ?? '(head sheet)'}`);
}

// Head-sheet keys owned by the as_of snapshot (D-02); every stat_* key on the snapshot is added dynamically.
// Relationships, wants and voice live on the head sheet only and are never compared.
export const SNAPSHOT_OWNED_KEYS = [
  'realm', 'realm_tier', 'realm_stage', 'realm_stage_label', 't_year', 't_day', 't_sort', 't_label',
  'level', 'path', 'physique', 'bloodline', 'grade', 'grade_tier', 'spirit_root', 'profession_rank',
  'digestion', 'floor', 'element', 'corruption', 'bond_stage', 'bond_stage_rank',
];

/** Head-sheet sync findings [{ kind: 'SYNC'|'BASELINE', character, detail }] for canon characters, in input order. */
export function headSync({ characters, snapshots }) {
  const findings = [];
  for (const c of characters) {
    if (c.fm.type !== 'character' || c.fm.status !== 'canon') continue;
    const own = snapshots.filter((s) => s.fm.type === 'snapshot'
      && linkTarget(s.fm.character) === c.name
      && s.fm.status === 'canon'
      && ['baseline', 'actual'].includes(s.fm.track));
    const gone = new Set(own.map((s) => linkTarget(s.fm.supersedes)).filter((x) => x !== null));
    const canonSnaps = own.filter((s) => Number.isInteger(s.fm.t_sort) && !gone.has(s.basename));
    if (!canonSnaps.length) {
      if (c.fm.sheet_detail === 'full') findings.push({ kind: 'BASELINE', character: c.name, detail: 'full sheet has no canon baseline' });
      continue;
    }
    let newest = canonSnaps[0];
    for (const s of canonSnaps.slice(1)) if (isNewer(s, newest)) newest = s;
    const current = linkTarget(c.fm.as_of);
    if (current !== newest.basename) {
      findings.push({ kind: 'SYNC', character: c.name, detail: `as_of -> ${current ?? 'none'} but newest baseline/actual is ${newest.basename}` });
      continue;
    }
    const keys = [...SNAPSHOT_OWNED_KEYS, ...Object.keys(newest.fm).filter((k) => k.startsWith('stat_') && !SNAPSHOT_OWNED_KEYS.includes(k))];
    for (const k of keys) {
      const sv = newest.fm[k];
      if (sv === null || sv === undefined) continue;
      if (JSON.stringify(c.fm[k]) !== JSON.stringify(sv)) {
        findings.push({ kind: 'SYNC', character: c.name, detail: `${k} ${JSON.stringify(c.fm[k] ?? null)} != ${JSON.stringify(sv)} (as_of ${newest.basename})` });
      }
    }
  }
  return findings;
}

// Relationship fields that should be mirrored on the other character (D-25). `mentors` has no mirror
// (a mentee link lives in the mentor's ## Relationships body) and `affiliations` point to factions.
export const MIRROR_FIELDS = { allies: 'allies', rivals: 'rivals', enemies: 'enemies', family: 'family', bonds: 'bonds' };

const asList = (v) => (v === null || v === undefined ? [] : Array.isArray(v) ? v : [v]);
const isCanonChar = (c) => c.fm.type === 'character' && c.fm.status === 'canon';

/** One-sided relationship links between canon characters: [{ from, to, field }]. Information, never an error. */
export function mirrorReport({ characters }) {
  const canon = characters.filter(isCanonChar);
  const byName = new Map(canon.map((c) => [c.name, c]));
  const out = [];
  for (const a of canon) {
    for (const [f, back] of Object.entries(MIRROR_FIELDS)) {
      for (const entry of asList(a.fm[f])) {
        const to = linkTarget(entry);
        const b = to === null ? null : byName.get(to);
        if (!b || b === a) continue;
        if (!asList(b.fm[back]).some((x) => linkTarget(x) === a.name)) out.push({ from: a.name, to: b.name, field: f });
      }
    }
  }
  return out;
}

/** Canon faction notes under series/<slug>, skipping sessions, decisions and parking. */
export function loadFactions(root, slug) {
  const out = [];
  for (const rel of walkMarkdown(root, `series/${slug}`)) {
    if (['/sessions/', '/decisions/', '/parking/'].some((d) => rel.includes(d))) continue;
    const { fm } = readNote(fs.readFileSync(path.join(root, ...rel.split('/')), 'utf8'));
    if (fm.type === 'faction' && fm.status === 'canon') out.push({ rel, name: stripMd(rel.split('/').pop()), fm });
  }
  return out;
}

/** Cast count hints over canon characters (D-17). */
export function castHints({ characters, factions }) {
  const canon = characters.filter(isCanonChar);
  const full = canon.filter((c) => c.fm.sheet_detail === 'full');
  const tied = new Set();
  for (const c of canon) {
    for (const v of [c.fm.faction, c.fm.organization, ...asList(c.fm.affiliations)]) {
      const t = linkTarget(v);
      if (t !== null) tied.add(t);
    }
  }
  return {
    full: full.length,
    line: canon.filter((c) => c.fm.sheet_detail === 'line').length,
    nonMcFull: full.filter((c) => c.fm.role !== 'mc').length,
    factionsWithCast: factions.filter((f) => tied.has(f.name)).length,
    factionsTotal: factions.length,
  };
}

/** { field, body } when STATE open_questions differs from the unchecked items under ## Open questions; else null. */
export function openQuestionsDrift(stateFm, stateBody) {
  const field = stateFm?.open_questions;
  if (!Number.isInteger(field)) return null;
  const body = listOpenQuestions(stateBody ?? '').length;
  return field === body ? null : { field, body };
}

/** Text lines for `canon-query cast`. */
export function formatCast({ sync, mirrors, hints, drift }) {
  const lines = [];
  for (const f of sync) {
    if (f.kind === 'SYNC') lines.push(`SYNC ${f.character}: ${f.detail}`);
    else if (f.kind === 'BASELINE') lines.push(`BASELINE ${f.character}: full sheet has no canon baseline`);
  }
  for (const m of mirrors) lines.push(`MIRROR ${m.from} -> ${m.to} (${m.field}) has no ${m.to} -> ${m.from} (info)`);
  if (!lines.length) lines.push('OK head sheets in sync');
  lines.push(`COUNT full=${hints.full} line=${hints.line} non-mc-full=${hints.nonMcFull} factions-with-cast=${hints.factionsWithCast}/${hints.factionsTotal}`);
  if (drift) lines.push(`DRIFT STATE open_questions=${drift.field} but ## Open questions has ${drift.body}`);
  return lines;
}

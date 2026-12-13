// Canon pipeline helpers (read-only). Used by scripts/canon-query.mjs and scripts/session-start.mjs. Never writes vault files.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { splitFrontmatter } from './frontmatter.mjs';

export const SLUG_RE = /^[a-z0-9][a-z0-9-]*$/;
export const DECISION_FILE_RE = /^(?:([a-z0-9][a-z0-9-]*)-)?(D-\d{4})(?:-([a-z0-9][a-z0-9-]*))?\.md$/;

const ID_RE = /^D-\d{4}$/;
const TOPIC_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DOT = ' · ';
const FIXED_BASENAMES = new Set(['state.md', 'claude.md', 'dashboard.md', 'parking.md', 'banned-names.md']);
const LINK = /!?\[\[([^\]|#^]+)(?:[#^][^\]|]*)?(?:\|[^\]]*)?\]\]/g;

const lf = (text) => String(text).replace(/\r\n/g, '\n');
const baseOf = (rel) => rel.split('/').pop();
const stripMd = (name) => name.replace(/\.md$/i, '');
const absOf = (root, rel) => path.join(root, ...rel.split('/'));

/** Parse a note into { fm, body }. Never throws; on any problem fm = {} and body = whole text. */
export function readNote(text) {
  const t = lf(String(text).replace(/^\uFEFF/, ''));
  const split = splitFrontmatter(t);
  if (split.error) return { fm: {}, body: t };
  let fm;
  try {
    fm = parse(split.yaml);
  } catch {
    return { fm: {}, body: t };
  }
  if (fm === null || fm === undefined) fm = {};
  if (typeof fm !== 'object' || Array.isArray(fm)) return { fm: {}, body: t };
  return { fm, body: split.body };
}

/** Next decision ID from a list of basenames: max+1, gaps never filled. */
export function nextDecisionId(names) {
  let max = 0;
  for (const name of names) {
    const m = DECISION_FILE_RE.exec(String(name));
    if (!m) continue;
    const n = Number(m[2].slice(2));
    if (n > max) max = n;
  }
  if (max >= 9999) throw new Error('decision IDs exhausted (D-9999)');
  return 'D-' + String(max + 1).padStart(4, '0');
}

/** `<slug>-D-####-<topic>.md`; throws on a bad slug, id or topic. */
export function decisionFileName(slug, id, topic) {
  if (!SLUG_RE.test(String(slug))) throw new Error(`bad series slug: ${slug}`);
  if (!ID_RE.test(String(id))) throw new Error(`bad decision id: ${id}`);
  if (!TOPIC_RE.test(String(topic))) throw new Error(`bad decision topic: ${topic}`);
  return `${slug}-${id}-${topic}.md`;
}

/** Lines of the `## <heading>` section, up to the next `## ` line. Null when absent. */
function sectionLines(body, heading) {
  const lines = lf(body).split('\n');
  const start = lines.findIndex((l) => l.trimEnd() === `## ${heading}`);
  if (start === -1) return null;
  const out = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i].startsWith('## ')) break;
    out.push(lines[i]);
  }
  return out;
}

/** Checklist IDs from an optional `Covers:` line, which must be the first non-empty line at or after `start`. */
function readCovers(lines, start) {
  for (let k = start; k < lines.length; k++) {
    const l = lines[k].trim();
    if (l === '') continue;
    if (!l.startsWith('Covers:')) return [];
    return l.slice('Covers:'.length).split(/[\s,]+/).filter((t) => /^[A-Z]{2,3}-\d{2}$/.test(t));
  }
  return [];
}

/** Proposals from the `## Proposals` section: [{ id, title, ruling, covers }]. Missing Ruling line = 'open'; missing Covers line = []. */
export function parseProposals(body) {
  const lines = sectionLines(body, 'Proposals');
  if (!lines) return [];
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /^### (P\d+[a-z]?):[ \t]*(.+)$/.exec(lines[i]);
    if (!m) continue;
    let ruling = 'open';
    let covers = [];
    for (let j = i + 1; j < lines.length; j++) {
      const l = lines[j].trim();
      if (l === '') continue;
      if (l.startsWith('Ruling:')) {
        ruling = l.slice('Ruling:'.length).trim();
        covers = readCovers(lines, j + 1);
      }
      break;
    }
    out.push({ id: m[1], title: m[2].trim(), ruling, covers });
  }
  return out;
}

/** Parse a Ruling value into { verdict, target }. */
export function parseRuling(ruling) {
  const r = String(ruling ?? '').trim();
  if (r === 'open' || r === '') return { verdict: 'open', target: null };
  let m = /^(accepted|rejected|parked)\s*->\s*\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]$/.exec(r);
  if (m) return { verdict: m[1], target: m[2].trim() };
  m = /^revised\s*->\s*(P\d+[a-z]?)$/.exec(r);
  if (m) return { verdict: 'revised', target: m[1] };
  return { verdict: 'unknown', target: null };
}

/** H1 text; a `# D-0012: Title` heading yields `Title`. */
export function decisionTitle(body) {
  const m = /^# (.+)$/m.exec(lf(body));
  if (!m) return '';
  const h = m[1].trim();
  const d = /^D-\d{4}:\s*(.*)$/.exec(h);
  return d ? d[1].trim() : h;
}

/** Unchecked `- [ ] ` items under `## Open questions`. */
export function listOpenQuestions(body) {
  const lines = sectionLines(body, 'Open questions');
  if (!lines) return [];
  const out = [];
  for (const l of lines) {
    const m = /^- \[ \] (.+)$/.exec(l.trimEnd());
    if (m) out.push(m[1].trim());
  }
  return out;
}

const isDir = (p) => {
  try { return fs.statSync(p).isDirectory(); } catch { return false; }
};

/** Active series from series/ACTIVE.md. */
export function readActive(root) {
  const p = absOf(root, 'series/ACTIVE.md');
  if (!fs.existsSync(p)) return { slug: null, reason: 'missing', raw: '' };
  const { fm } = readNote(fs.readFileSync(p, 'utf8'));
  const raw = fm.active === null || fm.active === undefined ? '' : String(fm.active);
  const slug = raw.trim();
  if (slug === '') return { slug: null, reason: 'empty', raw };
  if (!SLUG_RE.test(slug)) return { slug: null, reason: 'bad-slug', raw };
  if (!isDir(absOf(root, `series/${slug}`))) return { slug: null, reason: 'no-folder', raw };
  return { slug, reason: null, raw };
}

/** Sorted vault-relative POSIX paths of `.md` files under relDir; [] if missing. */
export function walkMarkdown(root, relDir) {
  const out = [];
  const walk = (rel) => {
    let entries;
    try {
      entries = fs.readdirSync(absOf(root, rel), { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name.startsWith('.') || e.name === 'node_modules') continue;
      const child = path.posix.join(rel, e.name);
      if (e.isDirectory()) walk(child);
      else if (e.isFile() && e.name.endsWith('.md')) out.push(child);
    }
  };
  walk(relDir.replace(/\/+$/, ''));
  return out.sort();
}

/** Inner link name: strips [[ ]], alias and heading. */
function linkName(value) {
  let s = String(value).trim();
  if (s.startsWith('!')) s = s.slice(1);
  if (s.startsWith('[[')) s = s.slice(2);
  if (s.endsWith(']]')) s = s.slice(0, -2);
  return s.split('|')[0].split('#')[0].split('^')[0].trim();
}

const toList = (v) => (v === null || v === undefined ? [] : Array.isArray(v) ? v : [v]);

function loadNotes(root, relDir) {
  return walkMarkdown(root, relDir).map((rel) => ({ rel, ...readNote(fs.readFileSync(absOf(root, rel), 'utf8')) }));
}

/** Load decisions, sessions, parking notes and STATE for a series. Basenames exclude `.md`. */
export function loadSeries(root, slug) {
  const dir = `series/${slug}`;
  const statePath = absOf(root, `${dir}/STATE.md`);
  const state = fs.existsSync(statePath)
    ? { ...readNote(fs.readFileSync(statePath, 'utf8')), rel: `${dir}/STATE.md` }
    : null;

  const decisions = loadNotes(root, `${dir}/decisions`)
    .filter((n) => n.fm.type === 'decision')
    .map((n) => {
      const file = baseOf(n.rel);
      const m = DECISION_FILE_RE.exec(file);
      const id = ID_RE.test(String(n.fm.decision_id ?? '')) ? n.fm.decision_id : (m ? m[2] : null);
      return {
        basename: stripMd(file),
        rel: n.rel,
        id,
        outcome: n.fm.outcome ?? null,
        status: n.fm.status ?? null,
        area: n.fm.area ?? null,
        title: decisionTitle(n.body),
        session_date: n.fm.session_date ?? null,
        affects: toList(n.fm.affects).map(linkName).filter(Boolean),
      };
    })
    .sort((a, b) => String(a.id ?? '').localeCompare(String(b.id ?? '')));

  const sessions = loadNotes(root, `${dir}/sessions`)
    .filter((n) => n.fm.type === 'session')
    .map((n) => ({
      basename: stripMd(baseOf(n.rel)),
      rel: n.rel,
      session_date: n.fm.session_date ?? null,
      proposals: parseProposals(n.body),
    }))
    .sort((a, b) => a.basename.localeCompare(b.basename));

  const parking = loadNotes(root, `${dir}/parking`)
    .filter((n) => n.fm.type === 'parking' && baseOf(n.rel) !== 'PARKING.md')
    .map((n) => ({
      basename: stripMd(baseOf(n.rel)),
      rel: n.rel,
      status: n.fm.status ?? null,
      idea_kind: n.fm.idea_kind ?? null,
      title: decisionTitle(n.body),
    }));

  return { slug, dir, state, decisions, sessions, parking };
}

/** { slug, last, openQuestions, unpromoted } for the status line. */
export function seriesSummary(series) {
  const ids = series.decisions.map((d) => d.id).filter(Boolean).sort();
  const last = ids.length ? ids[ids.length - 1] : null;
  const openQuestions = series.state ? listOpenQuestions(series.state.body).length : 0;
  let unpromoted = 0;
  for (const s of series.sessions) {
    for (const p of s.proposals) if (parseRuling(p.ruling).verdict === 'open') unpromoted++;
  }
  return { slug: series.slug, last, openQuestions, unpromoted };
}

/** One-line series summary. */
export function formatStatusLine(summary) {
  return [
    `Series: ${summary.slug}`,
    `last: ${summary.last ?? 'none'}`,
    `${summary.openQuestions} open questions`,
    `${summary.unpromoted} unpromoted proposals`,
  ].join(DOT);
}

const normLink = (s) => String(s).trim().toLowerCase().replace(/^\/+/, '').replace(/\.md$/, '');

function keysFor(rel) {
  return { base: stripMd(baseOf(rel)).toLowerCase(), rel: stripMd(rel).toLowerCase() };
}

function matches(inner, keys) {
  return inner === keys.base || inner === keys.rel || inner.endsWith('/' + keys.base);
}

/**
 * Downstream notes of a changed canon note: links in any wikilink form, alias-only links,
 * and the triggering decision's `affects`. Read-only; returns [{ path, reasons, status, type, flaggable, why }].
 */
export function findImpact({ files, seriesDir, targetRel, aliases = [], affects = [] }) {
  const target = keysFor(targetRel);
  const aliasSet = new Set(toList(aliases).filter((a) => a !== null && a !== undefined && String(a).trim() !== '').map(normLink));
  const affectNames = toList(affects).map(linkName).filter(Boolean).map(normLink);
  const out = [];
  for (const { rel, text } of files) {
    if (rel.startsWith(`${seriesDir}/sessions/`) || rel.startsWith(`${seriesDir}/decisions/`)) continue;
    if (rel === targetRel) continue;
    if (FIXED_BASENAMES.has(baseOf(rel).toLowerCase())) continue;

    const src = lf(text);
    let real = false;
    let alias = false;
    for (const m of src.matchAll(LINK)) {
      const inner = normLink(m[1]);
      if (matches(inner, target)) real = true;
      else if (aliasSet.has(inner)) alias = true;
    }
    const fileKeys = keysFor(rel);
    const affected = affectNames.some((name) => matches(name, fileKeys) || fileKeys.rel.endsWith('/' + name));

    const reasons = [];
    if (real) reasons.push('links-to');
    else if (alias) reasons.push('alias-only');
    if (affected) reasons.push('affects');
    if (!reasons.length) continue;

    const { fm } = readNote(src);
    const status = fm.status ?? null;
    const type = fm.type ?? null;
    let flaggable = true;
    let why = '';
    if (type === 'snapshot' && (fm.track === 'baseline' || fm.track === 'actual')) {
      flaggable = false;
      why = `write-once snapshot (track: ${fm.track})`;
    } else if (status === 'rejected' || status === 'superseded') {
      flaggable = false;
      why = `status: ${status}`;
    } else if (!real && !affected && alias) {
      flaggable = false;
      why = 'alias-only link (possible mis-link)';
    }
    out.push({ path: rel, reasons, status, type, flaggable, why });
  }
  return out.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

/** Rel paths whose basename equals basename (case-insensitive, `.md` optional). */
export function findNameCollisions(relPaths, basename) {
  const key = stripMd(String(basename).trim()).toLowerCase();
  return relPaths.filter((rel) => stripMd(baseOf(rel)).toLowerCase() === key);
}

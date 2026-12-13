#!/usr/bin/env node
// canon-query.mjs - read-only queries for the canon pipeline. Never writes files.
//   node scripts/canon-query.mjs next-id    --series <slug>
//   node scripts/canon-query.mjs open       --series <slug> [--json]
//   node scripts/canon-query.mjs impact     --series <slug> --note <vault-rel path> [--decision <decision basename>] [--json]
//   node scripts/canon-query.mjs check-name --name <basename>
//   node scripts/canon-query.mjs check-names --series <slug> --names "<A,B,C>"
//   node scripts/canon-query.mjs summary    [--series <slug>]
//   node scripts/canon-query.mjs composition (--facets <id,id,...> [--primary <facet-id>] [--tone <tone-id>] | --series <slug>) [--json]
//   node scripts/canon-query.mjs date --series <slug> [--calendar <vault-rel path>] (--year <Y> --month <name|n> --day <d> | --t-sort <n>)   (negative years: --year=-12)
//   node scripts/canon-query.mjs snapshot-name --series <slug> --name <Name> --year <Y> --day <D> --book <B> --chapter <C> --track <baseline|planned|actual> [--correction]
//   node scripts/canon-query.mjs as-of --series <slug> (--year <Y> [--day <D>] | --t-sort <n>) [--track canon|planned] [--realm-tier <n>] [--character <Name>] [--json]
//   node scripts/canon-query.mjs cast --series <slug> [--json]
//   node scripts/canon-query.mjs roster --series <slug> [--json]
//   node scripts/canon-query.mjs roadmap --series <slug> [--json]
// Global: --root <dir> (default: the repo root containing this script). Exit 0 on success, 2 on usage errors
// (snapshot-name exits 1 when a write-once baseline/actual already exists).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import {
  SLUG_RE, readNote, nextDecisionId, parseRuling, readActive, loadSeries,
  seriesSummary, formatStatusLine, findImpact, findNameCollisions, walkMarkdown,
} from './lib/canon.mjs';
import { parseCalendar, toSort, fromSort } from './lib/calendar.mjs';
import { parseBannedList, checkNames } from './lib/names.mjs';
import {
  snapshotFileName, snapshotFolder, nextRevision, loadCast, resolveAsOf, formatAsOf, cutoffFor,
  headSync, mirrorReport, loadFactions, castHints, openQuestionsDrift, formatCast,
} from './lib/cast.mjs';
import { loadHeroineNotes, rosterReport, formatRoster, roadmapRows, formatRoadmap } from './lib/roster.mjs';
import { EXCLUDED_BASENAMES } from './lib/frontmatter.mjs';
import { loadFacets, loadTones, parseFacetList, checkComposition, formatFindings } from './lib/facets.mjs';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const COMMANDS = ['next-id', 'open', 'impact', 'check-name', 'summary', 'composition', 'date', 'check-names', 'snapshot-name', 'as-of', 'cast', 'roster', 'roadmap'];

function fail(msg) {
  process.stderr.write(`canon-query: ${msg}\n`);
  process.exit(2);
}

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: {
      series: { type: 'string' },
      note: { type: 'string' },
      decision: { type: 'string' },
      name: { type: 'string' },
      root: { type: 'string' },
      facets: { type: 'string' },
      primary: { type: 'string' },
      tone: { type: 'string' },
      calendar: { type: 'string' },
      year: { type: 'string' },
      month: { type: 'string' },
      day: { type: 'string' },
      't-sort': { type: 'string' },
      names: { type: 'string' },
      book: { type: 'string' },
      chapter: { type: 'string' },
      track: { type: 'string' },
      'realm-tier': { type: 'string' },
      character: { type: 'string' },
      correction: { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
    },
  });
} catch (err) {
  fail(err.message);
}

const { values, positionals } = args;
const cmd = positionals[0];
const root = values.root ? path.resolve(values.root) : DEFAULT_ROOT;
const absOf = (rel) => path.join(root, ...rel.split('/'));

if (!COMMANDS.includes(cmd)) fail(`unknown subcommand: ${cmd ?? '(none)'}. Use one of: ${COMMANDS.join(', ')}`);

function requireSeries() {
  const slug = values.series;
  if (!slug) fail(`${cmd} needs --series <slug>`);
  if (!SLUG_RE.test(slug)) fail(`bad series slug: ${slug}`);
  let ok = false;
  try { ok = fs.statSync(absOf(`series/${slug}`)).isDirectory(); } catch { ok = false; }
  if (!ok) fail(`series folder not found: series/${slug}`);
  return slug;
}

/** Integer option via Number; exit 2 when missing (if required) or not an integer. */
function intOpt(flag, required = true) {
  const v = values[flag];
  if (v === undefined) {
    if (required) fail(`${cmd} needs --${flag}`);
    return undefined;
  }
  const n = Number(v);
  if (v.trim() === '' || !Number.isInteger(n)) fail(`--${flag} must be an integer: ${v}`);
  return n;
}

const toList = (v) => (v === null || v === undefined ? [] : Array.isArray(v) ? v : [v]);

switch (cmd) {
  case 'next-id': {
    const slug = requireSeries();
    const names = walkMarkdown(root, `series/${slug}/decisions`).map((rel) => rel.split('/').pop());
    try {
      console.log(nextDecisionId(names));
    } catch (err) {
      fail(err.message);
    }
    break;
  }

  case 'open': {
    const slug = requireSeries();
    const series = loadSeries(root, slug);
    const rows = [];
    const sessions = new Set();
    for (const s of series.sessions) {
      for (const p of s.proposals) {
        if (parseRuling(p.ruling).verdict !== 'open') continue;
        rows.push({ index: rows.length + 1, session: s.basename, rel: s.rel, id: p.id, title: p.title, covers: p.covers });
        sessions.add(s.basename);
      }
    }
    if (values.json) {
      console.log(JSON.stringify(rows, null, 2));
    } else if (rows.length === 0) {
      console.log('0 open proposals');
    } else {
      for (const r of rows) console.log(`[${r.index}] ${r.session} ${r.id}: ${r.title}${r.covers.length ? ` (covers ${r.covers.join(', ')})` : ''}`);
      console.log(`${rows.length} open proposal(s) in ${sessions.size} session(s)`);
    }
    break;
  }

  case 'impact': {
    const slug = requireSeries();
    const seriesDir = `series/${slug}`;
    if (!values.note) fail('impact needs --note <vault-rel path>');
    const targetRel = values.note.replace(/\\/g, '/').replace(/^\.\//, '');
    const targetAbs = absOf(targetRel);
    if (!fs.existsSync(targetAbs)) fail(`note not found: ${targetRel}`);
    const { fm } = readNote(fs.readFileSync(targetAbs, 'utf8'));
    const aliases = [...toList(fm.aliases), ...toList(fm.display_name)];
    let affects = [];
    if (values.decision) {
      const want = values.decision.replace(/\.md$/, '');
      const d = loadSeries(root, slug).decisions.find((x) => x.basename === want);
      if (!d) fail(`decision not found in ${seriesDir}/decisions: ${values.decision}`);
      affects = d.affects;
    }
    const files = walkMarkdown(root, seriesDir).map((rel) => ({ rel, text: fs.readFileSync(absOf(rel), 'utf8') }));
    const hits = findImpact({ files, seriesDir, targetRel, aliases, affects });
    if (values.json) {
      console.log(JSON.stringify(hits, null, 2));
    } else {
      for (const h of hits) {
        const tail = h.flaggable ? 'flag' : `list-only (${h.why})`;
        console.log(`${h.path} | ${h.reasons.join(', ')} | status=${h.status ?? 'none'} | ${tail}`);
      }
      console.log(`${hits.length} downstream note(s); ${hits.filter((h) => h.flaggable).length} flaggable`);
    }
    break;
  }

  case 'check-name': {
    if (!values.name) fail('check-name needs --name <basename>');
    const name = values.name.replace(/\.md$/i, '');
    const hits = findNameCollisions(walkMarkdown(root, 'series'), name);
    console.log(hits.length ? `taken: ${name} -> ${hits.join(', ')}` : `free: ${name}`);
    break;
  }

  case 'summary': {
    let slug;
    if (values.series) {
      slug = requireSeries();
    } else {
      slug = readActive(root).slug;
      if (!slug) {
        console.log('No active series.');
        break;
      }
    }
    console.log(formatStatusLine(seriesSummary(loadSeries(root, slug))));
    break;
  }

  case 'composition': {
    const hasFacets = values.facets !== undefined;
    const hasSeries = values.series !== undefined;
    if (hasFacets === hasSeries) fail('composition needs exactly one of --facets <ids> or --series <slug>');
    let input;
    if (hasSeries) {
      const slug = requireSeries();
      const state = loadSeries(root, slug).state;
      if (!state) fail(`STATE.md not found: series/${slug}/STATE.md`);
      input = { facets: parseFacetList(state.fm.facets), tone: state.fm.tone, primaryAxis: state.fm.primary_axis };
    } else {
      input = { facets: parseFacetList(values.facets), tone: values.tone, primaryAxis: values.primary };
    }
    const result = checkComposition(input, loadFacets(root), loadTones(root));
    const lines = formatFindings(result);
    if (values.json) console.log(JSON.stringify({ ...result, lines }, null, 2));
    else for (const l of lines) console.log(l);
    break;
  }

  case 'date': {
    const slug = requireSeries();
    let calRel;
    if (values.calendar) {
      calRel = values.calendar.replace(/\\/g, '/').replace(/^\.\//, '');
      if (!fs.existsSync(absOf(calRel))) fail(`calendar note not found: ${calRel}`);
    } else {
      const worldDir = `series/${slug}/world`;
      const found = walkMarkdown(root, worldDir).filter((rel) => {
        const { fm } = readNote(fs.readFileSync(absOf(rel), 'utf8'));
        return fm.type === 'world' && fm.area === 'calendar' && fm.status === 'canon';
      });
      if (found.length === 0) fail(`no canon calendar note (type: world, area: calendar) in ${worldDir}; pass --calendar <path> to use a draft`);
      if (found.length > 1) fail(`more than one canon calendar note in ${worldDir}: ${found.join(', ')}; pass --calendar <path>`);
      calRel = found[0];
    }
    const INT = /^-?\d+$/;
    const int = (flag) => {
      const v = values[flag];
      if (v === undefined) fail(`date needs --${flag}`);
      if (!INT.test(v)) fail(`--${flag} must be an integer: ${v}`);
      return Number(v);
    };
    try {
      const cal = parseCalendar(fs.readFileSync(absOf(calRel), 'utf8'));
      if (values['t-sort'] !== undefined) {
        const r = fromSort(cal, int('t-sort'));
        console.log(`t_year=${r.t_year} t_day=${r.t_day} t_sort=${r.t_year * 1000 + r.t_day} month="${r.month}" day=${r.day} t_label="${r.t_label}"`);
      } else {
        const year = int('year');
        if (values.month === undefined) fail('date needs --month');
        const month = /^\d+$/.test(values.month) ? Number(values.month) : values.month;
        const day = int('day');
        const r = toSort(cal, { year, month, day });
        console.log(`t_year=${r.t_year} t_day=${r.t_day} t_sort=${r.t_sort} t_label="${r.t_label}"`);
      }
    } catch (err) {
      fail(`${calRel}: ${err.message}`);
    }
    break;
  }

  case 'check-names': {
    const slug = requireSeries();
    const seriesDir = `series/${slug}`;
    const candidates = (values.names ?? '').split(',').map((n) => n.trim()).filter(Boolean);
    if (!candidates.length) fail('check-names needs --names "<A,B,C>"');
    const banned = [];
    for (const rel of ['_studio/naming/BANNED-NAMES.md', `${seriesDir}/BANNED-NAMES.md`]) {
      if (!fs.existsSync(absOf(rel))) continue;
      const { entries, errors } = parseBannedList(fs.readFileSync(absOf(rel), 'utf8'), rel);
      for (const e of errors) process.stderr.write(`canon-query: ${e}\n`);
      banned.push(...entries);
    }
    const existing = [];
    for (const rel of walkMarkdown(root, seriesDir)) {
      if (rel.startsWith(`${seriesDir}/sessions/`) || rel.startsWith(`${seriesDir}/decisions/`)) continue;
      const base = rel.split('/').pop();
      if (EXCLUDED_BASENAMES.has(base) || base === 'STATE.md') continue;
      existing.push({ name: base.replace(/\.md$/i, ''), rel });
      const { fm } = readNote(fs.readFileSync(absOf(rel), 'utf8'));
      for (const n of [...toList(fm.display_name), ...toList(fm.aliases)]) {
        if (typeof n === 'string' && n.trim()) existing.push({ name: n, rel });
      }
    }
    const results = checkNames(candidates, { banned, existing });
    const counts = { free: 0, banned: 0, taken: 0, near: 0 };
    for (const r of results) {
      counts[r.status]++;
      if (r.status === 'free') {
        console.log(`free: ${r.name}`);
        continue;
      }
      const sep = (k) => (k === 'taken' ? ', ' : '; ');
      const also = ['banned', 'taken', 'near'].filter((k) => k !== r.status && r[k].length)
        .map((k) => ` | also ${k}: ${r[k].join(sep(k))}`).join('');
      console.log(`${r.status}: ${r.name} -> ${r[r.status].join(sep(r.status))}${also}`);
    }
    console.log(`${results.length} candidate(s): ${counts.free} free, ${counts.banned} banned, ${counts.taken} taken, ${counts.near} near`);
    break;
  }

  case 'snapshot-name': {
    const slug = requireSeries();
    if (!values.name) fail('snapshot-name needs --name <Name>');
    if (!values.track) fail('snapshot-name needs --track <baseline|planned|actual>');
    const parts = { name: values.name, year: intOpt('year'), day: intOpt('day'), book: intOpt('book'), chapter: intOpt('chapter'), track: values.track };
    let base;
    try {
      base = snapshotFileName({ ...parts, revision: 1 }).replace(/\.md$/, '');
    } catch (err) {
      fail(err.message);
    }
    const folder = snapshotFolder(slug, values.name);
    let existing = [];
    try {
      existing = fs.readdirSync(absOf(folder)).filter((n) => n.endsWith('.md')).map((n) => n.replace(/\.md$/, ''));
    } catch {
      existing = [];
    }
    if (parts.track !== 'planned' && !existing.includes(base)) {
      console.log(`PATH ${folder}/${base}.md`);
      console.log('REVISION 1');
      console.log('SUPERSEDES none');
      break;
    }
    if (parts.track !== 'planned' && !values.correction) {
      console.log(`EXISTS ${folder}/${base}.md`);
      console.log('WRITE-ONCE baseline and actual snapshots are never rewritten; rerun with --correction for an _rN correction that supersedes it');
      process.exit(1);
    }
    const next = nextRevision(existing, base);
    console.log(`PATH ${folder}/${next.fileName}`);
    console.log(`REVISION ${next.revision}`);
    console.log(`SUPERSEDES ${next.supersedes ?? 'none'}`);
    break;
  }

  case 'as-of': {
    const slug = requireSeries();
    const track = values.track ?? 'canon';
    if (!['canon', 'planned'].includes(track)) fail(`as-of --track must be canon or planned: ${track}`);
    let cutoff;
    if (values['t-sort'] !== undefined) cutoff = intOpt('t-sort');
    else if (values.year !== undefined) cutoff = cutoffFor({ year: intOpt('year'), day: intOpt('day', false) });
    else fail('as-of needs --year <Y> [--day <D>] or --t-sort <n>');
    const realmTier = intOpt('realm-tier', false) ?? null;
    const { characters, snapshots } = loadCast(root, slug);
    const rows = resolveAsOf({ characters, snapshots, cutoff, track, realmTier, character: values.character ?? null });
    if (values.json) console.log(JSON.stringify({ series: slug, cutoff, track, rows }, null, 2));
    else for (const l of formatAsOf(rows)) console.log(l);
    break;
  }

  case 'cast': {
    const slug = requireSeries();
    const { characters, snapshots } = loadCast(root, slug);
    const factions = loadFactions(root, slug);
    let drift = null;
    const statePath = absOf(`series/${slug}/STATE.md`);
    if (fs.existsSync(statePath)) {
      const { fm, body } = readNote(fs.readFileSync(statePath, 'utf8'));
      drift = openQuestionsDrift(fm, body);
    }
    const sync = headSync({ characters, snapshots });
    const mirrors = mirrorReport({ characters });
    const hints = castHints({ characters, factions });
    if (values.json) console.log(JSON.stringify({ series: slug, sync, mirrors, hints, drift }, null, 2));
    else for (const l of formatCast({ sync, mirrors, hints, drift })) console.log(l);
    break;
  }

  case 'roster': {
    const slug = requireSeries();
    const { characters } = loadCast(root, slug);
    const { state, decisions } = loadSeries(root, slug);
    const harem = parseFacetList(state?.fm.facets).includes('relationship.harem');
    const report = rosterReport({ notes: loadHeroineNotes(root, slug), characters, decisions, harem });
    if (values.json) console.log(JSON.stringify({ series: slug, ...report }, null, 2));
    else for (const l of formatRoster(report)) console.log(l);
    break;
  }

  case 'roadmap': {
    const slug = requireSeries();
    const { state } = loadSeries(root, slug);
    const heat = state?.fm.heat ?? null;
    const pacing = state?.fm.heroine_pacing ?? null;
    const rows = roadmapRows(loadHeroineNotes(root, slug), { statePacing: pacing });
    if (values.json) console.log(JSON.stringify({ series: slug, heat, heroine_pacing: pacing, rows }, null, 2));
    else for (const l of formatRoadmap(rows, { heat, pacing })) console.log(l);
    break;
  }

}

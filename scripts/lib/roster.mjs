// roster.mjs - heroine roster check and roadmap: exact matches and gaps only; judging voice, arc and
// agency stays with Claude (D-16). Read-only: nothing here writes files.
// Used by scripts/canon-query.mjs (roster and roadmap subcommands).

import fs from 'node:fs';
import path from 'node:path';
import { readNote, walkMarkdown } from './canon.mjs';
import { linkTarget } from './cast.mjs';

export const ROSTER_ROLES = ['heroine', 'love-interest'];
export const LOVE_INTEREST_ADVISORY = 'ProgFantasyStudio is built around markets dominated by straight male readers. The love-interest role is supported; this never blocks.';

// Distinctness columns, in report order. `all` needs every one of ALL_COLUMNS to match.
const COLUMNS = ['archetype', 'party_role', 'meet_type', 'faction', 'path', 'goal'];
const ALL_COLUMNS = ['goal', 'path', 'faction', 'party_role'];

const isEmpty = (v) => v === null || v === undefined || String(v).trim() === '';
const normalize = (v) => (isEmpty(v) ? '' : String(v).toLowerCase().replace(/\s+/g, ' ').trim());
const byText = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const pairKey = (a, b) => [a, b].sort().join('|');

/** Heroine notes under series/<slug>/heroines: [{ rel, name, fm, body }]. */
export function loadHeroineNotes(root, slug) {
  const out = [];
  for (const rel of walkMarkdown(root, `series/${slug}/heroines`)) {
    const { fm, body } = readNote(fs.readFileSync(path.join(root, ...rel.split('/')), 'utf8'));
    if (fm.type === 'heroine') out.push({ rel, name: rel.split('/').pop().replace(/\.md$/i, ''), fm, body });
  }
  return out;
}

/** Map 'A|B' -> decision id for canon roster-waiver decisions naming exactly two head sheets (D-17). */
export function waivedPairs(decisions) {
  const out = new Map();
  for (const d of decisions) {
    if (d.area !== 'roster-waiver' || d.status !== 'canon' || d.affects.length !== 2) continue;
    out.set(pairKey(...d.affects.map(linkTarget)), d.id ?? d.basename);
  }
  return out;
}

/** Lines of the `## <heading>` section, up to the next `## ` line; [] when absent. */
function sectionLines(body, heading) {
  const lines = String(body).replace(/\r\n/g, '\n').split('\n');
  const start = lines.findIndex((l) => l.trimEnd() === `## ${heading}`);
  if (start === -1) return [];
  const end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  return lines.slice(start + 1, end === -1 ? lines.length : end);
}

/** Text of a `- <Label>:` line under `## Want, wound and goal`; '' when missing. */
function wantLine(body, label) {
  const prefix = `- ${label}:`;
  const line = sectionLines(body, 'Want, wound and goal').find((l) => l.startsWith(prefix));
  return line ? line.slice(prefix.length).trim() : '';
}

/** One roster member: a canon head sheet joined to its canon heroine note (or null). */
function member(sheet, note) {
  const faction = linkTarget(sheet.fm.faction) ?? linkTarget(note?.fm.faction);
  return {
    name: sheet.name,
    note,
    values: {
      archetype: note?.fm.archetype,
      party_role: note?.fm.party_role,
      meet_type: note?.fm.meet_type,
      faction,
      path: sheet.fm.path,
      goal: note ? wantLine(note.body, 'Goal') : '',
    },
  };
}

function memberGaps({ name, note, values }) {
  const missing = [];
  const check = (label, v) => { if (isEmpty(v)) missing.push(`missing ${label}`); };
  if (!note) missing.push('no heroine note');
  check('faction', values.faction);
  check('path', values.path);
  if (note) {
    check('archetype', values.archetype);
    check('party_role', values.party_role);
    check('meet_type', values.meet_type);
    check('introduction (book)', note.fm.book);
    for (const label of ['Want', 'Wound', 'Goal']) check(label, wantLine(note.body, label));
    check('After commitment', sectionLines(note.body, 'After commitment').join('\n'));
  }
  return missing.map((detail) => ({ character: name, detail }));
}

/**
 * Exact-match overlaps and missing fields among canon heroines and love interests (HER-04, HER-06).
 * Without the harem facet only the advisories are reported (D-08, D-21).
 */
export function rosterReport({ notes, characters, decisions, harem }) {
  const sheets = characters
    .filter((c) => c.fm.type === 'character' && c.fm.status === 'canon' && ROSTER_ROLES.includes(c.fm.role))
    .sort((a, b) => byText(a.name, b.name));
  const report = {
    skipped: !harem,
    count: sheets.length,
    gaps: [],
    overlaps: [],
    shared: [],
    waived: [],
    advisories: sheets.filter((c) => c.fm.role === 'love-interest').map((c) => `${c.name}: ${LOVE_INTEREST_ADVISORY}`),
  };
  if (!harem) return report;

  const canonNotes = notes.filter((n) => n.fm.type === 'heroine' && n.fm.status === 'canon');
  const members = sheets.map((s) => member(s, canonNotes.find((n) => linkTarget(n.fm.character) === s.name) ?? null));

  for (const m of members) report.gaps.push(...memberGaps(m));
  const names = new Set(members.map((m) => m.name));
  for (const n of canonNotes) {
    const target = linkTarget(n.fm.character);
    if (!names.has(target)) report.gaps.push({ character: target ?? n.name, detail: 'no character sheet' });
  }

  const waivers = waivedPairs(decisions);
  for (let i = 0; i < members.length; i++) {
    for (let j = i + 1; j < members.length; j++) {
      const a = members[i];
      const b = members[j];
      const fields = COLUMNS.filter((k) => normalize(a.values[k]) !== '' && normalize(a.values[k]) === normalize(b.values[k]));
      if (!fields.length) continue;
      const pair = { a: a.name, b: b.name };
      const decision = waivers.get(pairKey(a.name, b.name));
      if (decision) report.waived.push({ ...pair, decision });
      else if (fields.length === 1 && fields[0] === 'faction') report.shared.push(pair);
      else report.overlaps.push({ ...pair, fields, all: ALL_COLUMNS.every((k) => fields.includes(k)) });
    }
  }
  return report;
}

/** Text lines for `canon-query roster`. */
export function formatRoster(report) {
  const lines = report.advisories.map((a) => `ADVISORY ${a}`);
  if (report.skipped) {
    lines.push('ROSTER skipped: relationship.harem is not declared');
    return lines;
  }
  for (const g of report.gaps) lines.push(`GAP ${g.character}: ${g.detail}`);
  for (const o of report.overlaps) lines.push(`OVERLAP ${o.a} x ${o.b}: ${o.fields.join(', ')}${o.all ? ' (ALL matrix columns)' : ''}`);
  for (const s of report.shared) lines.push(`SHARED ${s.a} x ${s.b}: faction (info)`);
  for (const w of report.waived) lines.push(`WAIVED ${w.a} x ${w.b} (${w.decision})`);
  lines.push(`ROSTER ${report.count} member(s), ${report.gaps.length} gap(s), ${report.overlaps.length} overlap(s)`);
  return lines;
}

const int = (v) => (Number.isInteger(v) ? v : null);
const text = (v) => (isEmpty(v) ? null : String(v).trim());

/** Planned introductions and bond stages across heroine notes, in story order (HER-05, D-09). */
export function roadmapRows(notes, { statePacing } = {}) {
  const rows = notes
    .filter((n) => n.fm.type === 'heroine' && !['rejected', 'superseded'].includes(n.fm.status))
    .map((n) => {
      const character = linkTarget(n.fm.character);
      const override = text(n.fm.heroine_pacing);
      const stages = [];
      for (let rank = 1; rank <= 9; rank++) {
        const story_sort = int(n.fm[`bond_at_${rank}`]);
        const arc = text(n.fm[`bond_arc_${rank}`]);
        if (story_sort !== null || arc !== null) stages.push({ rank, story_sort, arc });
      }
      return {
        name: character ?? text(n.fm.display_name) ?? n.name,
        character,
        status: n.fm.status ?? null,
        story_sort: int(n.fm.story_sort),
        book: int(n.fm.book),
        chapter: int(n.fm.chapter),
        arc: text(n.fm.arc),
        pacing: override ?? text(statePacing),
        inherited: override === null,
        stages,
      };
    });
  const order = (r) => r.story_sort ?? Number.MAX_SAFE_INTEGER;
  return rows.sort((a, b) => order(a) - order(b) || byText(a.name, b.name));
}

/** Text lines for `canon-query roadmap`. */
export function formatRoadmap(rows, { heat, pacing } = {}) {
  const lines = [`SETTINGS heat=${text(heat) ?? 'unset'} heroine_pacing=${text(pacing) ?? 'unset'}`];
  for (const r of rows) {
    const arc = r.arc ? ` arc="${r.arc}"` : '';
    const series = r.inherited && r.pacing ? ' (series)' : '';
    const stages = r.stages.map((s) => `${s.rank}@${s.story_sort ?? '?'}${s.arc ? ` "${s.arc}"` : ''}`).join(', ');
    lines.push(`ROADMAP ${r.name} [${r.status}] intro=${r.story_sort ?? 'unset'}${arc} pacing=${r.pacing ?? 'unset'}${series} stages: ${stages || 'none'}`);
  }
  if (!rows.length) lines.push('ROADMAP none');
  return lines;
}

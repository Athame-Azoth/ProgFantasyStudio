// pacing.mjs - tier pacing, breakthrough gaps, grid and ceiling breaks, conflict mix and planned-snapshot
// integrity (TLS-03, PLN-04). Read-only: nothing here writes files.
// The planned track means baseline plus planned snapshots; actual snapshots are ignored (no reconciliation in v1).
// All comparisons are against the series' own grid and ceiling, with no tunable numbers (D-12).
// Every flag is advisory (D-07).

import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { readNote, walkMarkdown } from './canon.mjs';
import { activeSnapshots, charSlug, linkTarget } from './cast.mjs';
import { extractBlocks } from './schemas.mjs';

export const RESOLVERS = ['power', 'social', 'moral', 'knowledge', 'relationship', 'cost'];

const FLAG_ORDER = ['STALL', 'BUNCHED', 'SKIP', 'ABOVE', 'DROP', 'THREAT', 'RESET', 'CONFLICT', 'ORDER', 'DUPLICATE', 'BEFORE-BASELINE', 'REVIVED'];
const INTEGRITY = new Set(['ORDER', 'DUPLICATE', 'BEFORE-BASELINE', 'REVIVED']);
const TRACKS = ['baseline', 'planned'];
const RESET_KEYS = ['book', 'loses', 'keeps', 'new_top_tier'];
const MILESTONE_INTS = ['t_year', 't_day', 'chapter', 'realm_tier'];

const int = Number.isInteger;
const asList = (v) => (Array.isArray(v) ? v : []);
const obj = (v) => (v !== null && typeof v === 'object' && !Array.isArray(v) ? v : {});
const blank = (v) => v === undefined || v === null || v === '';
const byText = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const readRel = (root, rel) => readNote(fs.readFileSync(path.resolve(root, rel), 'utf8'));

/** Parse the first (or last) `yaml <tag>` block: { data, error }. Both null when there is no block. */
export function parseBlock(text, tag, { last = false } = {}) {
  const blocks = extractBlocks(text, tag);
  if (!blocks.length) return { data: null, error: null };
  try {
    return { data: parse(blocks[last ? blocks.length - 1 : 0]) ?? null, error: null };
  } catch (err) {
    return { data: null, error: `${tag} block is not valid YAML: ${err.message.split('\n')[0]}` };
  }
}

/** Every `yaml <tag>` block parsed, invalid ones reported in `warnings` and left out. */
function parseAll(text, tag, warnings) {
  const out = [];
  for (const raw of extractBlocks(text, tag)) {
    try {
      out.push(obj(parse(raw)));
    } catch (err) {
      warnings.push(`${tag} block is not valid YAML: ${err.message.split('\n')[0]}`);
    }
  }
  return out;
}

/**
 * Canon plans and realm ladder for a series, optionally overlaid with a draft (vault-relative path).
 * `milestones` comes from the draft only: canon planned snapshots on disk already carry the canon ones.
 */
export function loadPlans(root, slug, { draft } = {}) {
  const warnings = [];
  const seriesOutlines = [];
  const bookConflicts = new Map();

  for (const rel of walkMarkdown(root, `series/${slug}/plans`)) {
    const { fm, body } = readRel(root, rel);
    if (fm.type !== 'outline' || fm.status !== 'canon') continue;
    if (fm.outline_level === 'series') seriesOutlines.push(body);
    if (fm.outline_level !== 'book') continue;
    if (!int(fm.book)) {
      warnings.push(`${rel}: book outline has no integer book`);
      continue;
    }
    const { data, error } = parseBlock(body, 'pfs-conflicts');
    if (error) warnings.push(`book ${fm.book}: ${error}`);
    else if (data === null) warnings.push(`book ${fm.book}: no pfs-conflicts block`);
    else bookConflicts.set(fm.book, { book: fm.book, conflicts: asList(obj(data).conflicts), source: rel });
  }

  let curve = null;
  if (!seriesOutlines.length) warnings.push('no canon series outline');
  else {
    if (seriesOutlines.length > 1) warnings.push('more than one canon series outline');
    const { data, error } = parseBlock(seriesOutlines[0], 'pfs-power-curve');
    if (error) warnings.push(error);
    else if (data === null) warnings.push('no pfs-power-curve block');
    else curve = obj(data);
  }

  let realmTop = null;
  for (const rel of walkMarkdown(root, `series/${slug}`)) {
    const { fm } = readRel(root, rel);
    if (fm.type === 'realm' && fm.status === 'canon' && int(fm.realm_tier) && (realmTop === null || fm.realm_tier > realmTop)) {
      realmTop = fm.realm_tier;
    }
  }

  const bookMilestones = new Map();
  if (draft) {
    const { body } = readRel(root, draft);
    if (!['pfs-power-curve', 'pfs-conflicts', 'pfs-milestones'].some((tag) => extractBlocks(body, tag).length)) {
      warnings.push('draft has no pfs-power-curve, pfs-conflicts or pfs-milestones block');
    }
    const last = parseBlock(body, 'pfs-power-curve', { last: true });
    if (last.error) warnings.push(last.error);
    else if (last.data !== null) curve = obj(last.data);
    for (const block of parseAll(body, 'pfs-conflicts', warnings)) {
      if (!int(block.book)) warnings.push('draft pfs-conflicts block has no integer book');
      else bookConflicts.set(block.book, { book: block.book, conflicts: asList(block.conflicts), source: draft });
    }
    for (const block of parseAll(body, 'pfs-milestones', warnings)) {
      if (!int(block.book)) warnings.push('draft pfs-milestones block has no integer book');
      else bookMilestones.set(block.book, { book: block.book, milestones: asList(block.milestones), source: draft });
    }
  }

  const byBook = (map) => [...map.values()].sort((a, b) => a.book - b.book);
  return { curve, conflicts: byBook(bookConflicts), milestones: byBook(bookMilestones), realmTop, warnings };
}

/** The snapshot list as it would be once draft milestones were written. Pure. */
export function applyDraftMilestones(snapshots, milestones, characters) {
  let list = [...snapshots];
  const warnings = [];
  const names = new Set(characters.map((c) => c.name));
  const known = new Map(snapshots.map((s) => [s.basename, s]));

  for (const { book, milestones: entries } of milestones) {
    entries.forEach((raw, i) => {
      const m = obj(raw);
      if (m.mark === 'unchanged') return;
      const missing = ['character', ...MILESTONE_INTS, 'mark'].filter((k) => (MILESTONE_INTS.includes(k) ? !int(m[k]) : blank(m[k])));
      if ((m.mark === 'moved' || m.mark === 'dropped') && blank(m.replaces)) missing.push('replaces');
      if (missing.length) {
        warnings.push(`draft milestone ${i + 1} in book ${book}: missing ${missing.join(', ')}`);
        return;
      }
      if (!['new', 'moved', 'dropped'].includes(m.mark)) {
        warnings.push(`draft milestone ${i + 1} in book ${book}: unknown mark "${m.mark}"`);
        return;
      }
      const name = linkTarget(m.character);
      if (!names.has(name)) {
        warnings.push(`draft milestone character "${name}" has no head sheet`);
        return;
      }
      const replaces = m.mark === 'new' ? null : linkTarget(m.replaces);
      if (replaces !== null && !known.has(replaces)) warnings.push(`draft milestone replaces unknown snapshot "${replaces}"`);

      if (m.mark === 'dropped') {
        // The whole chain goes, so no older revision comes back to life.
        const gone = new Set();
        for (let s = known.get(replaces); s && !gone.has(s); s = known.get(linkTarget(s.fm.supersedes))) gone.add(s);
        list = list.filter((s) => !gone.has(s));
        return;
      }
      const fm = {
        type: 'snapshot',
        track: 'planned',
        status: 'proposed',
        character: `[[${name}]]`,
        t_year: m.t_year,
        t_day: m.t_day,
        t_sort: m.t_year * 1000 + m.t_day,
        t_label: `Year ${m.t_year}`,
        book,
        chapter: m.chapter,
        story_sort: book * 1000 + m.chapter,
        realm: m.realm,
        realm_tier: m.realm_tier,
      };
      if (replaces !== null) fm.supersedes = replaces;
      const basename = `draft:${charSlug(name)}_b${String(book).padStart(2, '0')}c${String(m.chapter).padStart(3, '0')}`;
      list.push({ rel: '', basename, body: '', fm });
    });
  }
  return { snapshots: list, warnings };
}

const storyOf = (s) => (int(s.fm.story_sort) ? s.fm.story_sort : (int(s.fm.book) ? s.fm.book : 0) * 1000 + (int(s.fm.chapter) ? s.fm.chapter : 0));
const bookOf = (s) => (int(s.fm.book) ? s.fm.book : Math.floor(storyOf(s) / 1000));
const chapterOf = (s) => (int(s.fm.chapter) ? s.fm.chapter : storyOf(s) % 1000);
const inWorld = (a, b) => a.fm.t_sort - b.fm.t_sort || storyOf(a) - storyOf(b) || byText(a.basename, b.basename);
const inStory = (a, b) => storyOf(a) - storyOf(b) || inWorld(a, b);

/** Flags that come from one character's live sequence (sorted in-world). Returns its book rows and breakthroughs. */
function characterFacts({ name, isMc, sequence, grid, resets, ceiling, realmTop, flag, warnings }) {
  for (const s of sequence) {
    if (!int(s.fm.realm_tier)) warnings.push(`${name}: snapshot ${s.basename} has no integer realm_tier`);
  }
  const tiered = sequence.filter((s) => int(s.fm.realm_tier));

  const breakthroughs = [];
  let previous = tiered[0];
  for (let i = 1; i < tiered.length; i++) {
    const [a, b] = [tiered[i - 1], tiered[i]];
    const from = a.fm.realm_tier;
    const to = b.fm.realm_tier;
    const book = bookOf(b);
    if (to > from) {
      const sameBook = book === bookOf(previous) && chapterOf(b) !== 999 && chapterOf(previous) !== 999;
      breakthroughs.push({
        character: name, book, from, to, at: storyOf(b), t_label: b.fm.t_label ?? null,
        gap_books: book - bookOf(previous), gap_chapters: sameBook ? chapterOf(b) - chapterOf(previous) : null,
      });
      previous = b;
    }
    if (to - from >= 2) flag('SKIP', book, name, `${from}->${to} in one step (${b.basename})`, `${name}: `);
    if (to < from && !resets.some((r) => r.book === book)) {
      flag('DROP', book, name, `${from}->${to} with no reset in book ${book} (${b.basename})`, `${name}: `);
    }
  }

  const planned = new Set(sequence.filter((s) => s.fm.track === 'planned').map(bookOf));
  const numbers = [...new Set([...planned, ...(isMc ? grid.keys() : [])])].sort((a, b) => a - b);
  const story = [...tiered].sort(inStory);
  const books = numbers.map((book) => {
    const row = isMc ? grid.get(book) : undefined;
    const plan = row && int(row.entry_tier) && int(row.exit_tier) ? { entry: row.entry_tier, exit: row.exit_tier } : null;
    const facts = { book, character: name, mc: isMc, planned: planned.has(book), entry: null, exit: null, gained: null, grid: plan };
    if (!facts.planned) return facts;

    const own = story.filter((s) => bookOf(s) === book);
    const before = story.filter((s) => storyOf(s) <= book * 1000);
    const upTo = story.filter((s) => storyOf(s) <= book * 1000 + 999);
    facts.entry = (before.at(-1) ?? own[0])?.fm.realm_tier ?? null;
    facts.exit = upTo.at(-1)?.fm.realm_tier ?? null;
    if (facts.entry !== null && facts.exit !== null) facts.gained = facts.exit - facts.entry;

    if (plan && facts.exit !== null && plan.exit > plan.entry && facts.exit < plan.exit) {
      flag('STALL', book, name, `grid plans ${plan.entry}->${plan.exit}, snapshots reach ${facts.exit}`, `book ${book} ${name}: `);
    }
    const count = breakthroughs.filter((b) => b.book === book).length;
    if (plan && count >= 2 && count > plan.exit - plan.entry) {
      flag('BUNCHED', book, name, `${count} breakthroughs, grid plans ${plan.exit - plan.entry} tier(s)`, `book ${book} ${name}: `);
    }

    // One line per book for each limit, naming the highest snapshot.
    const top = own.reduce((best, s) => (!best || s.fm.realm_tier > best.fm.realm_tier ? s : best), null);
    if (top) {
      const tier = top.fm.realm_tier;
      if (plan && tier > plan.exit) {
        flag('ABOVE', book, name, `tier ${tier} above the grid exit ${plan.exit} (${top.basename})`, `book ${book} ${name}: `);
      }
      if (int(ceiling) && tier > ceiling) {
        flag('ABOVE', book, name, `tier ${tier} above the declared ceiling ${ceiling} (${top.basename})`, `${name}: `);
      }
      if (int(realmTop) && tier > realmTop) {
        flag('ABOVE', book, name, `tier ${tier} above the highest canon realm tier ${realmTop} (${top.basename})`, `${name}: `);
      }
    }
    return facts;
  });

  return { books, breakthroughs };
}

/** Order, duplicate and before-baseline checks on one character's live sequence. */
function integrity({ name, sequence, flag }) {
  const story = [...sequence].sort(inStory);
  for (let i = 1; i < story.length; i++) {
    const [a, b] = [story[i - 1], story[i]];
    if (b.fm.t_sort < a.fm.t_sort) {
      flag('ORDER', bookOf(b), name, `${b.basename} is later in the story than ${a.basename} but earlier in-world`, `${name}: `);
    }
  }
  for (const [key, valueOf, sorted] of [['t_sort', (s) => s.fm.t_sort, sequence], ['story_sort', storyOf, story]]) {
    for (let i = 1; i < sorted.length; i++) {
      const [a, b] = [sorted[i - 1], sorted[i]];
      if (valueOf(a) === valueOf(b)) {
        flag('DUPLICATE', bookOf(b), name, `${a.basename} and ${b.basename} share ${key} ${valueOf(b)}`, `${name}: `);
      }
    }
  }
  const baselines = sequence.filter((s) => s.fm.track === 'baseline');
  if (!baselines.length) return;
  const firstT = Math.min(...baselines.map((s) => s.fm.t_sort));
  const firstStory = Math.min(...baselines.map(storyOf));
  for (const s of sequence) {
    if (s.fm.track === 'planned' && (s.fm.t_sort < firstT || storyOf(s) < firstStory)) {
      flag('BEFORE-BASELINE', bookOf(s), name, `${s.basename} precedes the baseline`, `${name}: `);
    }
  }
}

/** Facts and soft flags for a plan and a snapshot list. Pure. */
export function pacingReport({ curve, conflicts, characters, snapshots, realmTop = null, book = null }) {
  const flags = [];
  const warnings = [];
  const flag = (code, at, character, detail, prefix) => flags.push({ code, book: at, character, detail, line: `${code} ${prefix}${detail}` });

  const plan = obj(curve);
  const grid = new Map(asList(plan.books).map(obj).filter((r) => int(r.book)).map((r) => [r.book, r]));
  const resets = asList(plan.resets).map(obj);
  const ceiling = plan.ceiling_tier;

  const mcHead = characters.find((c) => c.fm.role === 'mc' && !['rejected', 'superseded'].includes(c.fm.status));
  const mc = mcHead ? mcHead.name : null;
  if (mc === null) warnings.push('no MC head sheet; grid comparisons skipped');

  const live = activeSnapshots(snapshots, TRACKS);
  const sequences = new Map();
  for (const s of live) {
    const name = linkTarget(s.fm.character);
    if (name === null) continue;
    if (!sequences.has(name)) sequences.set(name, []);
    sequences.get(name).push(s);
  }
  for (const list of sequences.values()) list.sort(inWorld);
  if (!live.some((s) => s.fm.track === 'planned')) warnings.push('no planned snapshots');

  const reported = [...sequences.keys()].filter((name) => sequences.get(name).some((s) => s.fm.track === 'planned'));
  if (mc !== null && grid.size && !reported.includes(mc)) reported.push(mc);
  reported.sort((a, b) => (a === mc ? -1 : b === mc ? 1 : byText(a, b)));

  const books = [];
  const breakthroughs = [];
  for (const name of reported) {
    const sequence = sequences.get(name) ?? [];
    const facts = characterFacts({ name, isMc: name === mc, sequence, grid, resets, ceiling, realmTop, flag, warnings });
    books.push(...facts.books);
    breakthroughs.push(...facts.breakthroughs);
    integrity({ name, sequence, flag });
  }
  books.sort((a, b) => a.book - b.book);

  for (const row of [...grid.values()].sort((a, b) => a.book - b.book)) {
    if (int(ceiling)) {
      for (const key of ['exit_tier', 'threat_tier']) {
        if (int(row[key]) && row[key] > ceiling) {
          flag('ABOVE', row.book, null, `${key} ${row[key]} above the declared ceiling ${ceiling}`, `grid book ${row.book}: `);
        }
      }
    }
    if (int(row.threat_tier) && int(row.entry_tier) && row.threat_tier < row.entry_tier) {
      flag('THREAT', row.book, null, `threat tier ${row.threat_tier} below the MC entry tier ${row.entry_tier}`, `book ${row.book}: `);
    }
  }
  for (const reset of resets) {
    const at = int(reset.book) ? reset.book : null;
    if (int(ceiling) && int(reset.new_top_tier) && reset.new_top_tier > ceiling) {
      flag('ABOVE', at, null, `new_top_tier ${reset.new_top_tier} above the declared ceiling ${ceiling}`, `grid book ${at ?? '?'}: `);
    }
    const missing = RESET_KEYS.filter((k) => blank(reset[k]));
    if (missing.length) flag('RESET', at, null, `missing ${missing.join(', ')}`, `book ${at ?? '?'}: `);
  }

  const mix = [];
  for (const entry of conflicts) {
    const list = asList(entry.conflicts).map(obj);
    const counts = {};
    for (const r of RESOLVERS) {
      const n = list.filter((c) => c.resolved_by === r).length;
      if (n) counts[r] = n;
    }
    if (Object.keys(counts).length) mix.push({ book: entry.book, counts });
    const conflict = (detail) => flag('CONFLICT', entry.book, null, detail, `book ${entry.book}: `);
    if (!list.length) conflict('no conflicts listed');
    else if (counts.power === list.length) conflict(`all ${list.length} conflict(s) resolve by power`);
    for (const c of list) {
      if (!RESOLVERS.includes(c.resolved_by)) conflict(`"${c.name ?? ''}" has unknown resolved_by "${c.resolved_by ?? ''}"`);
    }
  }

  // Name each live snapshot that only counts because whatever replaced it was retired.
  const byBasename = new Map(live.map((s) => [s.basename, s]));
  for (const retired of snapshots) {
    if (retired.fm.type !== 'snapshot' || !TRACKS.includes(retired.fm.track) || !['rejected', 'superseded'].includes(retired.fm.status)) continue;
    const back = byBasename.get(linkTarget(retired.fm.supersedes));
    if (!back) continue;
    const name = linkTarget(back.fm.character);
    flag('REVIVED', bookOf(back), name, `${back.basename} is current again because ${retired.basename} was retired without it`, `${name}: `);
  }

  const inBook = (b) => book === null || b === book;
  return {
    books: books.filter((b) => inBook(b.book)),
    breakthroughs: breakthroughs.filter((b) => inBook(b.book)),
    mix: mix.filter((m) => inBook(m.book)),
    flags: flags
      .filter((f) => inBook(f.book) || f.book === null || INTEGRITY.has(f.code))
      .sort((a, b) => FLAG_ORDER.indexOf(a.code) - FLAG_ORDER.indexOf(b.code)),
    warnings,
  };
}

/** Text lines: BOOK, BREAKTHROUGH, MIX, flags, WARN, then the PACING summary. */
export function formatPacing({ books, breakthroughs, mix, flags, warnings }) {
  const q = (v) => v ?? '?';
  const lines = [];
  for (const b of books) {
    const grid = b.grid ? ` grid=${b.grid.entry}->${b.grid.exit}` : '';
    lines.push(b.planned
      ? `BOOK ${b.book} ${b.character} entry=${q(b.entry)} exit=${q(b.exit)} gained=${q(b.gained)}${grid}`
      : `BOOK ${b.book} ${b.character}${grid} (no planned snapshots)`);
  }
  for (const b of breakthroughs) {
    const chapters = b.gap_chapters === null ? '' : ` gap_chapters=${b.gap_chapters}`;
    lines.push(`BREAKTHROUGH ${b.character} ${b.from}->${b.to} at=${b.at} gap_books=${b.gap_books}${chapters} t="${q(b.t_label)}"`);
  }
  for (const m of mix) {
    lines.push(`MIX book ${m.book}: ${RESOLVERS.filter((r) => m.counts[r]).map((r) => `${r}=${m.counts[r]}`).join(' ')}`);
  }
  for (const f of flags) lines.push(f.line);
  for (const w of warnings) lines.push(`WARN ${w}`);
  lines.push(`PACING ${flags.length} flag(s), ${warnings.length} warning(s)`);
  return lines;
}

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { extractBlock, extractBlocks } from '../lib/schemas.mjs';
import { loadCast } from '../lib/cast.mjs';
import { RESOLVERS, parseBlock, loadPlans, applyDraftMilestones, pacingReport, formatPacing } from '../lib/pacing.mjs';

describe('extractBlocks', () => {
  const doc = ['# T', '', '```yaml pfs-conflicts', 'book: 1', '```', '', '```yaml pfs-other', 'x: 1', '```', '', '```yaml pfs-conflicts', 'book: 2', '```', ''].join('\n');

  it('returns every block of the tag in order, CRLF included', () => {
    assert.deepEqual(extractBlocks(doc, 'pfs-conflicts'), ['book: 1', 'book: 2']);
    assert.deepEqual(extractBlocks(doc.replace(/\n/g, '\r\n'), 'pfs-conflicts'), ['book: 1', 'book: 2']);
  });
  it('returns [] when none', () => {
    assert.deepEqual(extractBlocks(doc, 'pfs-milestones'), []);
  });
  it('extractBlock is still the first block or null', () => {
    assert.equal(extractBlock(doc, 'pfs-conflicts'), 'book: 1');
    assert.equal(extractBlock(doc, 'pfs-milestones'), null);
  });
});

// Temp vault built from INLINE string fixtures (never .md files in the repo).
function tmpVault(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pfs-pacing-'));
  for (const [rel, content] of Object.entries(files)) {
    const p = path.join(dir, ...rel.split('/'));
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content);
  }
  return dir;
}

const note = (fm, body = '# Note\n') => '---\n' + fm + '\n---\n' + body;
const block = (tag, yaml) => '```yaml ' + tag + '\n' + yaml + '\n```\n';
// JSON is valid YAML, so fixtures are written as objects.
const jblock = (tag, data) => block(tag, JSON.stringify(data));

const head = (name, fm = {}) => ({ rel: '', name, body: '', fm: { type: 'character', status: 'canon', ...fm } });
const MC = head('Lin Wei', { role: 'mc' });

/** Snapshot at book/chapter; t_sort defaults to story_sort so story and world order agree. */
function snap(basename, book, chapter, tier, fm = {}) {
  const story = book * 1000 + chapter;
  return {
    rel: '', basename, body: '',
    fm: {
      type: 'snapshot', track: 'planned', status: 'proposed', character: '[[Lin Wei]]',
      book, chapter, story_sort: story, t_sort: story, t_label: 'Year 1', realm_tier: tier, ...fm,
    },
  };
}
const base = (tier = 1, fm = {}) => snap('base', 1, 0, tier, { track: 'baseline', status: 'canon', ...fm });

const gridBook = (book, entry, exit, fm = {}) => ({ book, entry_tier: entry, exit_tier: exit, threat: 'x', threat_tier: exit, ...fm });
const curve = (books, fm = {}) => ({ ceiling_tier: 9, books, resets: [], ...fm });

const run = (opts) => pacingReport({ curve: null, conflicts: [], characters: [MC], snapshots: [], ...opts });
const lines = (report) => formatPacing(report);
const of = (report, code) => lines(report).filter((l) => l.startsWith(code + ' '));

describe('parseBlock', () => {
  const doc = block('pfs-conflicts', 'book: 1') + '\n' + block('pfs-conflicts', 'book: 2');
  it('reads the first block, or the last on request', () => {
    assert.deepEqual(parseBlock(doc, 'pfs-conflicts'), { data: { book: 1 }, error: null });
    assert.deepEqual(parseBlock(doc, 'pfs-conflicts', { last: true }), { data: { book: 2 }, error: null });
    assert.deepEqual(parseBlock(doc, 'pfs-power-curve'), { data: null, error: null });
  });
  it('reports invalid YAML without throwing', () => {
    const r = parseBlock(block('pfs-conflicts', 'a: [1'), 'pfs-conflicts');
    assert.equal(r.data, null);
    assert.match(r.error, /^pfs-conflicts block is not valid YAML: /);
  });
});

describe('pacingReport facts', () => {
  it('reports tiers per book against the grid and flags a STALL', () => {
    const r = run({ curve: curve([gridBook(1, 1, 3)]), snapshots: [base(), snap('a', 1, 10, 2)] });
    assert.deepEqual(of(r, 'BOOK'), ['BOOK 1 Lin Wei entry=1 exit=2 gained=1 grid=1->3']);
    assert.deepEqual(of(r, 'BREAKTHROUGH'), ['BREAKTHROUGH Lin Wei 1->2 at=1010 gap_books=0 gap_chapters=10 t="Year 1"']);
    assert.deepEqual(of(r, 'STALL'), ['STALL book 1 Lin Wei: grid plans 1->3, snapshots reach 2']);
    assert.equal(lines(r).at(-1), 'PACING 1 flag(s), 0 warning(s)');
  });
  it('prints grid facts only for a sketched book, with no STALL', () => {
    const r = run({ curve: curve([gridBook(1, 1, 2), gridBook(2, 3, 4)]), snapshots: [base(), snap('a', 1, 999, 2)] });
    assert.ok(lines(r).includes('BOOK 2 Lin Wei grid=3->4 (no planned snapshots)'));
    assert.deepEqual(of(r, 'STALL'), []);
  });
  it('counts a chapter 999 exit as that book exit and the next book entry', () => {
    const r = run({
      curve: curve([gridBook(1, 1, 2), gridBook(2, 2, 3)]),
      snapshots: [base(), snap('exit1', 1, 999, 2), snap('mid2', 2, 5, 3)],
    });
    assert.deepEqual(of(r, 'BOOK'), [
      'BOOK 1 Lin Wei entry=1 exit=2 gained=1 grid=1->2',
      'BOOK 2 Lin Wei entry=2 exit=3 gained=1 grid=2->3',
    ]);
    assert.deepEqual(r.flags, []);
    // no gap_chapters across books or from a 999 chapter
    assert.deepEqual(of(r, 'BREAKTHROUGH'), [
      'BREAKTHROUGH Lin Wei 1->2 at=1999 gap_books=0 t="Year 1"',
      'BREAKTHROUGH Lin Wei 2->3 at=2005 gap_books=1 t="Year 1"',
    ]);
  });
  it('reports a non-MC character only for books with planned snapshots, without grid', () => {
    const rival = head('Mo Chen', { role: 'rival' });
    const r = run({
      curve: curve([gridBook(1, 1, 2)]),
      characters: [rival, MC],
      snapshots: [base(), snap('a', 1, 999, 2), snap('m', 1, 20, 5, { character: '[[Mo Chen]]' })],
    });
    assert.deepEqual(of(r, 'BOOK'), [
      'BOOK 1 Lin Wei entry=1 exit=2 gained=1 grid=1->2',
      'BOOK 1 Mo Chen entry=5 exit=5 gained=0',
    ]);
  });
  it('lists the conflict mix in RESOLVERS order; a mixed list is not flagged', () => {
    assert.deepEqual(RESOLVERS, ['power', 'social', 'moral', 'knowledge', 'relationship', 'cost']);
    const conflicts = [{ book: 1, conflicts: [{ name: 'a', resolved_by: 'knowledge' }, { name: 'b', resolved_by: 'power' }, { name: 'c', resolved_by: 'power' }] }];
    const r = run({ conflicts });
    assert.deepEqual(of(r, 'MIX'), ['MIX book 1: power=2 knowledge=1']);
    assert.deepEqual(of(r, 'CONFLICT'), []);
  });
});

describe('pacingReport flags', () => {
  it('BUNCHED when a book holds more MC gains than the grid plans', () => {
    const r = run({ curve: curve([gridBook(1, 1, 2)]), snapshots: [base(), snap('a', 1, 10, 2), snap('b', 1, 20, 3)] });
    assert.deepEqual(of(r, 'BUNCHED'), ['BUNCHED book 1 Lin Wei: 2 breakthroughs, grid plans 1 tier(s)']);
  });
  it('SKIP for a step of two or more tiers', () => {
    const r = run({ snapshots: [base(), snap('a', 1, 10, 3)] });
    assert.deepEqual(of(r, 'SKIP'), ['SKIP Lin Wei: 1->3 in one step (a)']);
  });
  it('ABOVE the grid exit, the ceiling and the highest canon realm tier', () => {
    const r = run({ curve: curve([gridBook(1, 1, 3)]), realmTop: 9, snapshots: [base(), snap('a', 1, 10, 10)] });
    assert.deepEqual(of(r, 'ABOVE'), [
      'ABOVE book 1 Lin Wei: tier 10 above the grid exit 3 (a)',
      'ABOVE Lin Wei: tier 10 above the declared ceiling 9 (a)',
      'ABOVE Lin Wei: tier 10 above the highest canon realm tier 9 (a)',
    ]);
  });
  it('ABOVE for grid tiers past the ceiling', () => {
    const r = run({ curve: curve([gridBook(2, 1, 2, { threat_tier: 10 })], { resets: [{ book: 2, loses: 'a', keeps: 'b', new_top_tier: 12 }] }) });
    assert.deepEqual(of(r, 'ABOVE'), [
      'ABOVE grid book 2: threat_tier 10 above the declared ceiling 9',
      'ABOVE grid book 2: new_top_tier 12 above the declared ceiling 9',
    ]);
  });
  it('DROP without a reset in that book, silent with one', () => {
    const snapshots = [base(3), snap('a', 2, 10, 2)];
    assert.deepEqual(of(run({ snapshots }), 'DROP'), ['DROP Lin Wei: 3->2 with no reset in book 2 (a)']);
    const reset = { book: 2, loses: 'standing', keeps: 'skills', new_top_tier: 9 };
    assert.deepEqual(of(run({ snapshots, curve: curve([], { resets: [reset] }) }), 'DROP'), []);
  });
  it('THREAT below the MC entry tier and RESET with a missing key', () => {
    const r = run({
      curve: curve([gridBook(2, 3, 4, { threat_tier: 2 })], { resets: [{ book: 4, loses: 'standing', new_top_tier: 9 }] }),
    });
    assert.deepEqual(of(r, 'THREAT'), ['THREAT book 2: threat tier 2 below the MC entry tier 3']);
    assert.deepEqual(of(r, 'RESET'), ['RESET book 4: missing keeps']);
  });
  it('CONFLICT for all-power, empty and unknown resolvers', () => {
    const r = run({
      conflicts: [
        { book: 1, conflicts: [{ name: 'a', resolved_by: 'power' }, { name: 'b', resolved_by: 'power' }] },
        { book: 2, conflicts: [] },
        { book: 3, conflicts: [{ name: 'The vote', resolved_by: 'luck' }] },
      ],
    });
    assert.deepEqual(of(r, 'CONFLICT'), [
      'CONFLICT book 1: all 2 conflict(s) resolve by power',
      'CONFLICT book 2: no conflicts listed',
      'CONFLICT book 3: "The vote" has unknown resolved_by "luck"',
    ]);
  });
  it('ORDER when story order and in-world order disagree', () => {
    const r = run({ snapshots: [base(), snap('a', 1, 10, 1, { t_sort: 3000 }), snap('b', 1, 20, 1, { t_sort: 2000 })] });
    assert.deepEqual(of(r, 'ORDER'), ['ORDER Lin Wei: b is later in the story than a but earlier in-world']);
  });
  it('DUPLICATE for a shared t_sort or story_sort', () => {
    const t = run({ snapshots: [base(), snap('a', 1, 10, 1, { t_sort: 1100 }), snap('b', 1, 20, 1, { t_sort: 1100 })] });
    assert.deepEqual(of(t, 'DUPLICATE'), ['DUPLICATE Lin Wei: a and b share t_sort 1100']);
    const s = run({ snapshots: [base(), snap('a', 1, 10, 1, { t_sort: 1100 }), snap('b', 1, 10, 1, { t_sort: 1200 })] });
    assert.deepEqual(of(s, 'DUPLICATE'), ['DUPLICATE Lin Wei: a and b share story_sort 1010']);
  });
  it('BEFORE-BASELINE for a planned snapshot earlier than the baseline', () => {
    const r = run({ snapshots: [base(1, { t_sort: 5000 }), snap('a', 1, 10, 1, { t_sort: 4000 })] });
    assert.deepEqual(of(r, 'BEFORE-BASELINE'), ['BEFORE-BASELINE Lin Wei: a precedes the baseline']);
  });
  it('REVIVED when a retired revision brings back the one it replaced', () => {
    const r = run({ snapshots: [base(), snap('a', 1, 10, 1), snap('a_r2', 1, 10, 1, { status: 'rejected', supersedes: 'a' })] });
    assert.deepEqual(of(r, 'REVIVED'), ['REVIVED Lin Wei: a is current again because a_r2 was retired without it']);
  });
  it('orders flags by code and keeps integrity codes under a book filter', () => {
    const opts = {
      curve: curve([gridBook(1, 1, 4), gridBook(2, 3, 3, { threat_tier: 1 })]),
      snapshots: [base(), snap('a', 1, 10, 3), snap('b', 1, 20, 3, { t_sort: 1005 }), snap('c', 2, 10, 1, { t_sort: 900 })],
    };
    const all = run(opts).flags.map((f) => f.code);
    assert.deepEqual(all, ['STALL', 'SKIP', 'THREAT', 'ORDER', 'ORDER', 'BEFORE-BASELINE']);
    const one = run({ ...opts, book: 1 });
    assert.deepEqual(one.flags.map((f) => f.code), ['STALL', 'SKIP', 'ORDER', 'ORDER', 'BEFORE-BASELINE']);
    assert.deepEqual(one.books.map((b) => b.book), [1]);
  });
});

describe('pacingReport warnings', () => {
  it('warns on a missing MC, no planned snapshots and a non-integer tier', () => {
    const r = run({ characters: [], snapshots: [] });
    assert.ok(lines(r).includes('WARN no MC head sheet; grid comparisons skipped'));
    assert.ok(lines(r).includes('WARN no planned snapshots'));
    const s = run({ snapshots: [base(), snap('a', 1, 10, 'two')] });
    assert.ok(lines(s).includes('WARN Lin Wei: snapshot a has no integer realm_tier'));
  });
});

const outline = (fm, body) => note('type: outline\nschema_version: 1\nseries: demo\n' + fm, '# Outline\n\n' + body);
const realm = (tier, status = 'canon') => note('type: realm\nstatus: ' + status + '\nschema_version: 1\nrealm_tier: ' + tier);
const BASELINE = note([
  'type: snapshot', 'status: canon', 'schema_version: 1', 'track: baseline', 'character: "[[Lin Wei]]"',
  'book: 1', 'chapter: 0', 'story_sort: 1000', 't_sort: 1000', 't_label: "Year 1"', 'realm_tier: 1',
].join('\n'));
const HEAD = note('type: character\nstatus: canon\nschema_version: 1\nrole: mc', '# Lin Wei\n');
const PLANNED = note([
  'type: snapshot', 'status: proposed', 'schema_version: 1', 'track: planned', 'character: "[[Lin Wei]]"',
  'book: 1', 'chapter: 999', 'story_sort: 1999', 't_sort: 1999', 't_label: "Year 1"', 'realm_tier: 2',
].join('\n'));

const SERIES_CURVE = curve([gridBook(1, 1, 3)]);
const planFiles = {
  'series/demo/plans/arc.md': outline('status: canon\noutline_level: series', jblock('pfs-power-curve', SERIES_CURVE)),
  'series/demo/plans/book-1.md': outline('status: canon\noutline_level: book\nbook: 1',
    jblock('pfs-conflicts', { book: 1, conflicts: [{ name: 'a', resolved_by: 'power' }] })
    + jblock('pfs-milestones', { book: 1, milestones: [{ character: 'Lin Wei', mark: 'new', t_year: 1, t_day: 1, chapter: 1, realm_tier: 9 }] })),
  'series/demo/plans/book-2.md': outline('status: proposed\noutline_level: book\nbook: 2', ''),
  'series/demo/world/realm-a.md': realm(3),
  'series/demo/world/realm-b.md': realm(9),
  'series/demo/world/realm-c.md': realm(20, 'draft'),
  'series/demo/cast/Lin Wei/Lin Wei.md': HEAD,
  'series/demo/cast/Lin Wei/snapshots/base.md': BASELINE,
  'series/demo/cast/Lin Wei/snapshots/exit.md': PLANNED,
};

/** loadPlans + loadCast + applyDraftMilestones + pacingReport, the way the CLI chains them. */
function fullRun(files, draft) {
  const root = tmpVault(files);
  const plans = loadPlans(root, 'demo', { draft });
  const cast = loadCast(root, 'demo');
  const applied = applyDraftMilestones(cast.snapshots, plans.milestones, cast.characters);
  const report = pacingReport({ curve: plans.curve, conflicts: plans.conflicts, characters: cast.characters, snapshots: applied.snapshots, realmTop: plans.realmTop });
  report.warnings = [...plans.warnings, ...applied.warnings, ...report.warnings];
  return { plans, out: formatPacing(report) };
}

const DRAFT = 'series/demo/sessions/draft.md';
const session = (body) => note('type: session\nstatus: draft\nschema_version: 1', '# Session\n\n' + body);
const milestone = (fm = {}) => ({ character: 'Lin Wei', kind: 'breakthrough', t_year: 1, t_day: 40, chapter: 12, realm: 'R', realm_tier: 2, mark: 'new', ...fm });
const drafted = (milestones, extra = {}) => fullRun({
  ...planFiles, ...extra, [DRAFT]: session(jblock('pfs-milestones', { book: 1, milestones })),
}, DRAFT);
const grep = (out, code) => out.filter((l) => l.startsWith(code + ' '));

describe('loadPlans', () => {
  it('reads canon outlines and realm notes and ignores milestones without a draft', () => {
    const { plans, out } = fullRun(planFiles);
    assert.deepEqual(plans.curve, SERIES_CURVE);
    assert.deepEqual(plans.conflicts.map((c) => [c.book, c.source]), [[1, 'series/demo/plans/book-1.md']]);
    assert.deepEqual(plans.milestones, []);
    assert.equal(plans.realmTop, 9);
    assert.deepEqual(plans.warnings, []);
    assert.deepEqual(grep(out, 'ABOVE'), []);
    assert.ok(out.includes('BOOK 1 Lin Wei entry=1 exit=2 gained=1 grid=1->3'));
  });
  it('lets the last draft block override canon', () => {
    const conflicts = (by) => jblock('pfs-conflicts', { book: 1, conflicts: [{ name: 'a', resolved_by: by }] });
    const { plans, out } = fullRun({
      ...planFiles,
      [DRAFT]: session(jblock('pfs-power-curve', curve([gridBook(1, 1, 5)])) + jblock('pfs-power-curve', curve([gridBook(1, 1, 2)]))
        + conflicts('power') + conflicts('cost')
        + jblock('pfs-milestones', { book: 1, milestones: [milestone({ realm_tier: 9 })] })
        + jblock('pfs-milestones', { book: 1, milestones: [] })),
    }, DRAFT);
    assert.ok(out.includes('BOOK 1 Lin Wei entry=1 exit=2 gained=1 grid=1->2'));
    assert.deepEqual(grep(out, 'MIX'), ['MIX book 1: cost=1']);
    assert.deepEqual(plans.milestones.map((m) => m.milestones), [[]]);
    assert.deepEqual(grep(out, 'ABOVE'), []);
  });
  it('warns instead of throwing on missing or broken input', () => {
    const empty = fullRun({ 'series/demo/STATE.md': note('type: state') });
    assert.ok(empty.out.includes('WARN no canon series outline'));
    assert.ok(empty.out.includes('WARN no MC head sheet; grid comparisons skipped'));
    assert.ok(empty.out.includes('WARN no planned snapshots'));

    const bad = fullRun({
      'series/demo/plans/arc.md': outline('status: canon\noutline_level: series', block('pfs-power-curve', 'a: [1')),
      'series/demo/plans/arc-2.md': outline('status: canon\noutline_level: series', ''),
      'series/demo/plans/book-1.md': outline('status: canon\noutline_level: book\nbook: 1', ''),
      [DRAFT]: session('No blocks here.\n'),
    }, DRAFT);
    assert.ok(bad.out.includes('WARN more than one canon series outline'));
    assert.ok(bad.out.includes('WARN book 1: no pfs-conflicts block'));
    assert.ok(bad.out.includes('WARN draft has no pfs-power-curve, pfs-conflicts or pfs-milestones block'));

    const broken = fullRun({ 'series/demo/plans/arc.md': outline('status: canon\noutline_level: series', block('pfs-power-curve', 'a: [1')) });
    assert.ok(broken.out.some((l) => l.startsWith('WARN pfs-power-curve block is not valid YAML: ')));
    const none = fullRun({ 'series/demo/plans/arc.md': outline('status: canon\noutline_level: series', '') });
    assert.ok(none.out.includes('WARN no pfs-power-curve block'));
  });
});

describe('applyDraftMilestones', () => {
  it('builds a virtual planned snapshot without touching the input', () => {
    const input = [base()];
    const r = applyDraftMilestones(input, [{ book: 2, milestones: [milestone()] }], [MC]);
    assert.equal(input.length, 1);
    assert.deepEqual(r.warnings, []);
    assert.equal(r.snapshots[1].basename, 'draft:lin-wei_b02c012');
    assert.deepEqual(r.snapshots[1].fm, {
      type: 'snapshot', track: 'planned', status: 'proposed', character: '[[Lin Wei]]', t_year: 1, t_day: 40,
      t_sort: 1040, t_label: 'Year 1', book: 2, chapter: 12, story_sort: 2012, realm: 'R', realm_tier: 2,
    });
  });
  it('flags new milestones above the grid exit and the ceiling', () => {
    const { out } = drafted([milestone({ realm_tier: 10 })]);
    assert.ok(out.includes('ABOVE book 1 Lin Wei: tier 10 above the grid exit 3 (draft:lin-wei_b01c012)'));
    assert.ok(out.includes('ABOVE Lin Wei: tier 10 above the declared ceiling 9 (draft:lin-wei_b01c012)'));
  });
  it('flags a skipping step and a stall', () => {
    const extra = { 'series/demo/cast/Lin Wei/snapshots/exit.md': note('type: other') };
    assert.deepEqual(grep(drafted([milestone({ realm_tier: 3 })], extra).out, 'SKIP'), ['SKIP Lin Wei: 1->3 in one step (draft:lin-wei_b01c012)']);
    assert.deepEqual(grep(drafted([milestone()], extra).out, 'STALL'), ['STALL book 1 Lin Wei: grid plans 1->3, snapshots reach 2']);
  });
  it('flags two milestones at one point as DUPLICATE', () => {
    const { out } = drafted([milestone(), milestone({ kind: 'path' })]);
    assert.ok(out.includes('DUPLICATE Lin Wei: draft:lin-wei_b01c012 and draft:lin-wei_b01c012 share t_sort 1040'));
  });
  it('moved replaces, dropped removes the chain, unchanged adds nothing', () => {
    const moved = drafted([milestone({ chapter: 999, t_day: 999, mark: 'moved', replaces: 'exit' })]);
    assert.deepEqual(grep(moved.out, 'DUPLICATE'), []);
    assert.deepEqual(grep(moved.out, 'REVIVED'), []);

    const chain = {
      'series/demo/cast/Lin Wei/snapshots/exit_r2.md': PLANNED.replace('realm_tier: 2', 'realm_tier: 3\nsupersedes: exit'),
    };
    const dropped = drafted([milestone({ mark: 'dropped', replaces: 'exit_r2' })], chain);
    assert.ok(dropped.out.includes('BOOK 1 Lin Wei grid=1->3 (no planned snapshots)'));
    assert.ok(dropped.out.includes('WARN no planned snapshots'));
    assert.deepEqual(grep(dropped.out, 'BREAKTHROUGH'), []);
    assert.deepEqual(grep(dropped.out, 'REVIVED'), []);

    const same = drafted([milestone({ mark: 'unchanged' })]);
    assert.deepEqual(same.out, fullRun(planFiles).out);
  });
  it('warns on an incomplete entry, unknown character and unknown replaces', () => {
    const { out } = drafted([
      milestone({ realm_tier: undefined }),
      milestone({ character: 'Nobody' }),
      milestone({ mark: 'dropped', replaces: 'gone' }),
    ]);
    assert.ok(out.includes('WARN draft milestone 1 in book 1: missing realm_tier'));
    assert.ok(out.includes('WARN draft milestone character "Nobody" has no head sheet'));
    assert.ok(out.includes('WARN draft milestone replaces unknown snapshot "gone"'));
  });
});

const CLI = fileURLToPath(new URL('../pacing.mjs', import.meta.url));
const cli = (root, ...args) => spawnSync(process.execPath, [CLI, '--root', root, ...args], { encoding: 'utf8' });
const snapshotOf = (root) => fs.readdirSync(root, { recursive: true }).map(String).sort()
  .map((rel) => [rel, fs.statSync(path.join(root, rel)).isFile() ? fs.readFileSync(path.join(root, rel), 'utf8') : null]);

describe('pacing.mjs CLI', () => {
  const vault = (extra = {}) => tmpVault({ 'series/ACTIVE.md': note('active: "demo"'), ...planFiles, ...extra });

  it('prints BOOK lines and the summary for the active series', () => {
    const r = cli(vault());
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^BOOK 1 Lin Wei entry=1 exit=2 gained=1 grid=1->3$/m);
    assert.match(r.stdout, /^PACING \d+ flag\(s\), 0 warning\(s\)$/m);
  });
  it('prints JSON with --json', () => {
    const r = cli(vault(), '--series', 'demo', '--book', '1', '--json');
    assert.equal(r.status, 0, r.stderr);
    const out = JSON.parse(r.stdout);
    assert.deepEqual(Object.keys(out), ['series', 'books', 'breakthroughs', 'mix', 'flags', 'warnings']);
    assert.ok(out.flags.some((f) => f.code === 'STALL'));
  });
  it('--draft checks a power curve block against the ceiling', () => {
    const root = vault({ [DRAFT]: session(jblock('pfs-power-curve', curve([gridBook(1, 1, 12)]))) });
    const r = cli(root, '--draft', DRAFT);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^ABOVE grid book 1: exit_tier 12 above the declared ceiling 9$/m);
  });
  it('--draft checks milestones before any snapshot file exists', () => {
    const files = { ...planFiles, [DRAFT]: session(jblock('pfs-milestones', { book: 1, milestones: [milestone({ realm_tier: 4 })] })) };
    delete files['series/demo/cast/Lin Wei/snapshots/exit.md'];
    const root = tmpVault(files);
    const r = cli(root, '--series', 'demo', '--draft', DRAFT);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^ABOVE book 1 Lin Wei: tier 4 above the grid exit 3 \(draft:lin-wei_b01c012\)$/m);
  });
  it('says so when there is no active series', () => {
    const r = cli(tmpVault({ 'series/ACTIVE.md': note('active: ""') }));
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), 'No active series.');
  });
  it('exits 2 on usage errors', () => {
    const root = vault();
    for (const args of [['--bogus'], ['--series', 'Bad Slug'], ['--series', 'nope'], ['--book', '0'], ['--book', '1.5'], ['--book', 'x'], ['--draft', 'series/demo/sessions/none.md']]) {
      const r = cli(root, ...args);
      assert.equal(r.status, 2, args.join(' '));
      assert.match(r.stderr, /^pacing: /, args.join(' '));
    }
  });
  it('writes nothing', () => {
    const root = vault({ [DRAFT]: session(jblock('pfs-milestones', { book: 1, milestones: [milestone()] })) });
    const before = snapshotOf(root);
    assert.equal(cli(root, '--draft', DRAFT).status, 0);
    assert.equal(cli(root, '--json').status, 0);
    assert.deepEqual(snapshotOf(root), before);
  });
});

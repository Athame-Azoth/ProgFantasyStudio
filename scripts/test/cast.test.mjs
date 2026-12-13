import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  TRACKS, charSlug, snapshotFileName, parseSnapshotName, snapshotFolder, nextRevision,
  linkTarget, cutoffFor, loadCast, resolveAsOf, formatAsOf, activeSnapshots,
  SNAPSHOT_OWNED_KEYS, headSync, MIRROR_FIELDS, mirrorReport, castHints, openQuestionsDrift, loadFactions, formatCast,
} from '../lib/cast.mjs';

// Temp vault built from INLINE string fixtures (never .md files in the repo).
function tmpVault(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pfs-cast-'));
  for (const [rel, content] of Object.entries(files)) {
    const p = path.join(dir, ...rel.split('/'));
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content);
  }
  return dir;
}

const note = (fm, body) => '---\n' + fm + '\n---\n' + body;

// In-memory fixtures for resolveAsOf.
const head = (name, fm = {}) => ({
  rel: `series/demo/cast/${name}/${name}.md`, name, body: `# ${name}\n`,
  fm: { type: 'character', status: 'canon', realm: 'Mortal', realm_tier: 1, t_sort: 0, t_label: 'Y0', ...fm },
});
const snap = (basename, fm = {}) => ({
  rel: `series/demo/cast/X/snapshots/${basename}.md`, basename, body: `# ${basename}\n`,
  fm: { type: 'snapshot', status: 'canon', track: 'baseline', ...fm },
});

describe('TRACKS', () => {
  it('lists the three tracks', () => {
    assert.deepEqual(TRACKS, ['baseline', 'planned', 'actual']);
  });
});

describe('charSlug', () => {
  it('slugs names', () => {
    assert.equal(charSlug('Elder Mo'), 'elder-mo');
    assert.equal(charSlug("O'Neil the Third"), 'o-neil-the-third');
    assert.equal(charSlug('Fang Yuan (young)'), 'fang-yuan-young');
  });
  it('throws on empty', () => {
    assert.throws(() => charSlug(''));
  });
});

describe('snapshotFileName', () => {
  it('builds a planned revision name', () => {
    assert.equal(
      snapshotFileName({ name: 'Elder Mo', year: 3, day: 120, book: 2, chapter: 14, track: 'planned', revision: 2 }),
      'elder-mo_y0003d120_b02c014_planned_r2.md',
    );
  });
  it('builds a negative-year baseline name', () => {
    assert.equal(
      snapshotFileName({ name: 'Lin Wei', year: -12, day: 5, book: 1, chapter: 0, track: 'baseline' }),
      'lin-wei_yn0012d005_b01c000_baseline.md',
    );
  });
  it('omits the suffix for revision 1', () => {
    assert.equal(
      snapshotFileName({ name: 'Lin Wei', year: 1, day: 0, book: 1, chapter: 1, track: 'actual', revision: 1 }),
      'lin-wei_y0001d000_b01c001_actual.md',
    );
  });
  it('throws RangeError on bad parts', () => {
    const ok = { name: 'A', year: 1, day: 1, book: 1, chapter: 1, track: 'baseline' };
    for (const bad of [
      { year: 1.5 }, { year: 10000 }, { year: -10000 }, { day: -1 }, { day: 1000 }, { book: 100 },
      { book: -1 }, { chapter: 1000 }, { chapter: 'x' }, { track: 'bogus' }, { revision: 0 }, { revision: 1.5 },
    ]) {
      assert.throws(() => snapshotFileName({ ...ok, ...bad }), RangeError, JSON.stringify(bad));
    }
  });
});

describe('parseSnapshotName', () => {
  it('round-trips both examples', () => {
    const a = { name: 'Elder Mo', year: 3, day: 120, book: 2, chapter: 14, track: 'planned', revision: 2 };
    assert.deepEqual(parseSnapshotName(snapshotFileName(a)),
      { slug: 'elder-mo', year: 3, day: 120, book: 2, chapter: 14, track: 'planned', revision: 2 });
    const b = { name: 'Lin Wei', year: -12, day: 5, book: 1, chapter: 0, track: 'baseline' };
    assert.deepEqual(parseSnapshotName(snapshotFileName(b).replace(/\.md$/, '')),
      { slug: 'lin-wei', year: -12, day: 5, book: 1, chapter: 0, track: 'baseline', revision: 1 });
  });
  it('returns null for non-snapshot names', () => {
    assert.equal(parseSnapshotName('notes.md'), null);
  });
});

describe('snapshotFolder', () => {
  it('builds the folder path', () => {
    assert.equal(snapshotFolder('demo', 'Elder Mo'), 'series/demo/cast/Elder Mo/snapshots');
  });
});

describe('nextRevision', () => {
  it('starts at 1 with no matches', () => {
    assert.deepEqual(nextRevision(['y_planned.md'], 'x_planned'), { revision: 1, fileName: 'x_planned.md', supersedes: null });
  });
  it('supersedes the bare base at revision 2', () => {
    assert.deepEqual(nextRevision(['x_planned.md'], 'x_planned'), { revision: 2, fileName: 'x_planned_r2.md', supersedes: 'x_planned' });
  });
  it('takes the max revision for this base only', () => {
    assert.deepEqual(nextRevision(['x_planned', 'x_planned_r2', 'y_planned_r5'], 'x_planned'),
      { revision: 3, fileName: 'x_planned_r3.md', supersedes: 'x_planned_r2' });
  });
});

describe('linkTarget', () => {
  it('normalizes links', () => {
    assert.equal(linkTarget(null), null);
    assert.equal(linkTarget(undefined), null);
    assert.equal(linkTarget(''), null);
    assert.equal(linkTarget('[[Elder Mo]]'), 'Elder Mo');
    assert.equal(linkTarget('[[series/demo/cast/Elder Mo/Elder Mo|Mo]]'), 'Elder Mo');
    assert.equal(linkTarget('[[Elder Mo#Voice]]'), 'Elder Mo');
    assert.equal(linkTarget('Elder Mo.md'), 'Elder Mo');
  });
});

describe('cutoffFor', () => {
  it('uses day 999 when day is absent', () => {
    assert.equal(cutoffFor({ year: 3 }), 3999);
    assert.equal(cutoffFor({ year: -12, day: 5 }), -11995);
  });
});

describe('loadCast', () => {
  it('loads characters and snapshots by type', () => {
    const root = tmpVault({
      'series/demo/cast/Lin Wei/Lin Wei.md': note('type: character\nstatus: canon\nrealm_tier: 2\nt_sort: 1000', '# Lin Wei\n'),
      'series/demo/cast/Lin Wei/snapshots/lin-wei_y0001d000_b01c000_baseline.md':
        note('type: snapshot\ntrack: baseline\nstatus: canon\nt_sort: 1000', '# snap\n'),
      'series/demo/cast/Lin Wei/notes.md': note('type: lore\nstatus: draft', '# notes\n'),
    });
    const cast = loadCast(root, 'demo');
    assert.deepEqual(cast.characters.map((c) => [c.rel, c.name, c.fm.realm_tier]),
      [['series/demo/cast/Lin Wei/Lin Wei.md', 'Lin Wei', 2]]);
    assert.deepEqual(cast.snapshots.map((s) => s.basename), ['lin-wei_y0001d000_b01c000_baseline']);
    assert.equal(cast.snapshots[0].fm.t_sort, 1000);
    assert.match(cast.snapshots[0].body, /# snap/);
  });
});

describe('resolveAsOf', () => {
  it('canon mode returns the latest canon baseline/actual at or before the cutoff', () => {
    const characters = [head('A')];
    const snapshots = [
      snap('a_base', { character: '[[A]]', t_sort: 1000, realm_tier: 1, realm: 'Mortal' }),
      snap('a_act2', { character: '[[A]]', track: 'actual', t_sort: 2000, realm_tier: 2, realm: 'Qi' }),
      snap('a_act5', { character: '[[A]]', track: 'actual', t_sort: 5000, realm_tier: 4, realm: 'Core' }),
    ];
    let rows = resolveAsOf({ characters, snapshots, cutoff: 3999 });
    assert.equal(rows.length, 1);
    assert.equal(rows[0].snapshot, 'a_act2');
    assert.equal(rows[0].source, 'snapshot');
    assert.equal(rows[0].realm_tier, 2);
    rows = resolveAsOf({ characters, snapshots, cutoff: 1500 });
    assert.equal(rows[0].snapshot, 'a_base');
  });

  it('a baseline _r2 that supersedes the original wins although both are canon', () => {
    const rows = resolveAsOf({
      characters: [head('A')],
      snapshots: [
        snap('a_base', { character: '[[A]]', t_sort: 1000, realm_tier: 1 }),
        snap('a_base_r2', { character: '[[A]]', t_sort: 900, realm_tier: 2, revision: 2, supersedes: '[[a_base]]' }),
      ],
      cutoff: 3999,
    });
    assert.equal(rows[0].snapshot, 'a_base_r2');
  });

  it('same t_sort: actual beats baseline, higher revision beats lower', () => {
    let rows = resolveAsOf({
      characters: [head('A')],
      snapshots: [
        snap('a_act', { character: '[[A]]', track: 'actual', t_sort: 1000, realm_tier: 2 }),
        snap('a_base', { character: '[[A]]', t_sort: 1000, realm_tier: 1, revision: 3 }),
      ],
      cutoff: 3999,
    });
    assert.equal(rows[0].snapshot, 'a_act');
    rows = resolveAsOf({
      characters: [head('A')],
      snapshots: [
        snap('a_base_r3', { character: '[[A]]', t_sort: 1000, realm_tier: 3, revision: 3 }),
        snap('a_base_r2', { character: '[[A]]', t_sort: 1000, realm_tier: 2, revision: 2 }),
      ],
      cutoff: 3999,
    });
    assert.equal(rows[0].snapshot, 'a_base_r3');
  });

  it('planned mode uses baseline + planned, ignores actual, drops a superseded planned', () => {
    const characters = [head('A')];
    const snapshots = [
      snap('a_base', { character: '[[A]]', t_sort: 1000, realm_tier: 1 }),
      snap('a_act', { character: '[[A]]', track: 'actual', t_sort: 3000, realm_tier: 9 }),
      snap('a_plan', { character: '[[A]]', track: 'planned', status: 'proposed', t_sort: 2000, realm_tier: 2 }),
      snap('a_plan_r2', { character: '[[A]]', track: 'planned', status: 'proposed', t_sort: 1500, realm_tier: 3, revision: 2, supersedes: '[[a_plan]]' }),
    ];
    const rows = resolveAsOf({ characters, snapshots, cutoff: 3999, track: 'planned' });
    assert.equal(rows[0].snapshot, 'a_plan_r2');
    assert.equal(rows[0].track, 'planned');
    const canon = resolveAsOf({ characters, snapshots, cutoff: 3999 });
    assert.equal(canon[0].snapshot, 'a_act');
  });

  it('ignores a rejected planned snapshot in planned mode', () => {
    const rows = resolveAsOf({
      characters: [head('A')],
      snapshots: [
        snap('a_base', { character: '[[A]]', t_sort: 1000, realm_tier: 1 }),
        snap('a_plan', { character: '[[A]]', track: 'planned', status: 'rejected', t_sort: 2000, realm_tier: 2 }),
      ],
      cutoff: 3999,
      track: 'planned',
    });
    assert.equal(rows[0].snapshot, 'a_base');
  });

  it('falls back to the head sheet only when its t_sort is at or before the cutoff', () => {
    let rows = resolveAsOf({ characters: [head('C', { t_sort: 2000, realm_tier: 2, t_label: 'Y2' })], snapshots: [], cutoff: 3999 });
    assert.deepEqual(rows, [{
      character: 'C', source: 'head', snapshot: null, track: null, realm: 'Mortal', realm_tier: 2, t_sort: 2000, t_label: 'Y2',
    }]);
    rows = resolveAsOf({ characters: [head('C', { t_sort: 5000 })], snapshots: [], cutoff: 3999 });
    assert.deepEqual(rows, []);
  });

  it('a draft head sheet is absent in canon mode and present in planned mode', () => {
    const characters = [head('B', { status: 'draft' })];
    assert.deepEqual(resolveAsOf({ characters, snapshots: [], cutoff: 3999 }), []);
    assert.equal(resolveAsOf({ characters, snapshots: [], cutoff: 3999, track: 'planned' }).length, 1);
  });

  it('filters by realmTier and character', () => {
    const characters = [head('A', { realm_tier: 3 }), head('B', { realm_tier: 3 }), head('C', { realm_tier: 4 })];
    const byTier = resolveAsOf({ characters, snapshots: [], cutoff: 3999, realmTier: 3 });
    assert.deepEqual(byTier.map((r) => r.character), ['A', 'B']);
    const byName = resolveAsOf({ characters, snapshots: [], cutoff: 3999, character: 'B' });
    assert.deepEqual(byName.map((r) => r.character), ['B']);
  });

  it('sorts tier descending then name ascending', () => {
    const characters = [head('B', { realm_tier: 3 }), head('C', { realm_tier: 4 }), head('A', { realm_tier: 3 }), head('D', { realm_tier: null })];
    const rows = resolveAsOf({ characters, snapshots: [], cutoff: 3999 });
    assert.deepEqual(rows.map((r) => [r.character, r.realm_tier]), [['C', 4], ['A', 3], ['B', 3], ['D', null]]);
  });
});

describe('formatAsOf', () => {
  it('formats rows', () => {
    assert.deepEqual(formatAsOf([
      { character: 'A', source: 'snapshot', snapshot: 'a_base', track: 'baseline', realm: 'Qi', realm_tier: 2, t_sort: 1000, t_label: 'Y1' },
      { character: 'B', source: 'head', snapshot: null, track: null, realm: 'Mortal', realm_tier: 1, t_sort: 0, t_label: 'Y0' },
    ]), [
      'ASOF A tier=2 realm="Qi" t=1000 Y1 <- a_base',
      'ASOF B tier=1 realm="Mortal" t=0 Y0 <- (head sheet)',
    ]);
  });
  it('prints none for no rows', () => {
    assert.deepEqual(formatAsOf([]), ['ASOF none']);
  });
});

// ---- CLI ----
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'canon-query.mjs');
const run = (root, ...args) => spawnSync(process.execPath, [CLI, ...args, '--root', root], { encoding: 'utf8' });

const LW = 'series/demo/cast/Lin Wei';
const LW_BASE = 'lin-wei_y0003d000_b01c000_baseline';
function linWeiVault(extra = {}) {
  return tmpVault({
    'series/demo/STATE.md': note('type: state\nstatus: canon', '# State\n'),
    [`${LW}/Lin Wei.md`]: note('type: character\nstatus: canon\nrealm: Mortal\nrealm_tier: 1\nt_sort: 0\nt_label: Y0', '# Lin Wei\n'),
    [`${LW}/snapshots/lin-wei_y0001d000_b01c000_baseline.md`]: note(
      'type: snapshot\ncharacter: "[[Lin Wei]]"\ntrack: baseline\nstatus: canon\nt_sort: 1000\nt_label: Y1\nrealm: Qi Gathering\nrealm_tier: 2', '# s1\n'),
    [`${LW}/snapshots/lin-wei_y0002d100_b01c010_actual.md`]: note(
      'type: snapshot\ncharacter: "[[Lin Wei]]"\ntrack: actual\nstatus: canon\nt_sort: 2100\nt_label: Y2\nrealm: Foundation\nrealm_tier: 3', '# s2\n'),
    ...extra,
  });
}

describe('canon-query as-of', () => {
  it('prints the latest canon snapshot at the cutoff', () => {
    const root = linWeiVault();
    const r = run(root, 'as-of', '--series', 'demo', '--year', '3');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^ASOF Lin Wei tier=3 realm="Foundation" t=2100 Y2 <- lin-wei_y0002d100_b01c010_actual$/m);
    const early = run(root, 'as-of', '--series', 'demo', '--t-sort', '1500');
    assert.match(early.stdout, /tier=2 .*<- lin-wei_y0001d000_b01c000_baseline/);
  });
  it('prints JSON with --json', () => {
    const r = run(linWeiVault(), 'as-of', '--series', 'demo', '--year', '3', '--realm-tier', '3', '--json');
    assert.equal(r.status, 0, r.stderr);
    const out = JSON.parse(r.stdout);
    assert.equal(out.series, 'demo');
    assert.equal(out.cutoff, 3999);
    assert.equal(out.track, 'canon');
    assert.equal(out.rows.length, 1);
  });
  it('exits 2 with no time', () => {
    assert.equal(run(linWeiVault(), 'as-of', '--series', 'demo').status, 2);
  });
  it('exits 2 on a bad track or non-integer', () => {
    assert.equal(run(linWeiVault(), 'as-of', '--series', 'demo', '--year', '3', '--track', 'actual').status, 2);
    assert.equal(run(linWeiVault(), 'as-of', '--series', 'demo', '--year', '3.5').status, 2);
  });
});

describe('canon-query snapshot-name', () => {
  const base = ['snapshot-name', '--series', 'demo', '--name', 'Lin Wei', '--year', '3', '--day', '0', '--book', '1', '--chapter', '0'];
  it('prints a fresh path', () => {
    const r = run(linWeiVault(), ...base, '--track', 'baseline');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, new RegExp(`^PATH ${LW}/snapshots/${LW_BASE}\\.md$`, 'm'));
    assert.match(r.stdout, /^REVISION 1$/m);
    assert.match(r.stdout, /^SUPERSEDES none$/m);
  });
  it('refuses to rewrite an existing baseline without --correction', () => {
    const root = linWeiVault({ [`${LW}/snapshots/${LW_BASE}.md`]: note('type: snapshot', '# x\n') });
    const r = run(root, ...base, '--track', 'baseline');
    assert.equal(r.status, 1);
    assert.match(r.stdout, new RegExp(`^EXISTS ${LW}/snapshots/${LW_BASE}\\.md$`, 'm'));
    assert.match(r.stdout, /WRITE-ONCE/);
    const c = run(root, ...base, '--track', 'baseline', '--correction');
    assert.equal(c.status, 0, c.stderr);
    assert.match(c.stdout, /^REVISION 2$/m);
    assert.match(c.stdout, new RegExp(`^SUPERSEDES ${LW_BASE}$`, 'm'));
  });
  it('numbers a planned snapshot after an existing _r2', () => {
    const p = 'lin-wei_y0003d000_b01c000_planned';
    const root = linWeiVault({
      [`${LW}/snapshots/${p}.md`]: note('type: snapshot', '# x\n'),
      [`${LW}/snapshots/${p}_r2.md`]: note('type: snapshot', '# x\n'),
    });
    const r = run(root, ...base, '--track', 'planned');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, new RegExp(`^PATH ${LW}/snapshots/${p}_r3\\.md$`, 'm'));
    assert.match(r.stdout, /^REVISION 3$/m);
    assert.match(r.stdout, new RegExp(`^SUPERSEDES ${p}_r2$`, 'm'));
  });
  it('exits 2 on a bad track, a missing arg or an out-of-range part', () => {
    assert.equal(run(linWeiVault(), ...base, '--track', 'bogus').status, 2);
    assert.equal(run(linWeiVault(), 'snapshot-name', '--series', 'demo', '--name', 'Lin Wei', '--track', 'planned').status, 2);
    assert.equal(run(linWeiVault(), ...base.slice(0, -2), '--chapter', '1000', '--track', 'planned').status, 2);
  });
});

// ---- headSync (D-02, D-18) ----
const MO = 'mo_y0001d000_b01c000_baseline';
const MO2 = 'mo_y0002d000_b01c010_actual';
const moSnaps = () => [
  snap(MO, { character: '[[Mo]]', t_sort: 1000, realm: 'Qi', realm_tier: 2, t_label: 'Y1' }),
  snap(MO2, { character: '[[Mo]]', track: 'actual', t_sort: 2000, realm: 'Core', realm_tier: 4, t_label: 'Y2' }),
];
const moHead = (fm = {}) => head('Mo', {
  sheet_detail: 'full', as_of: `[[${MO2}]]`, realm: 'Core', realm_tier: 4, t_sort: 2000, t_label: 'Y2', ...fm,
});

describe('SNAPSHOT_OWNED_KEYS', () => {
  it('lists realm and time keys but no relationship, wants or voice keys', () => {
    for (const k of ['realm', 'realm_tier', 't_sort', 'level', 'bond_stage_rank']) assert.ok(SNAPSHOT_OWNED_KEYS.includes(k), k);
    for (const k of ['allies', 'faction', 'wants', 'voice']) assert.ok(!SNAPSHOT_OWNED_KEYS.includes(k), k);
  });
});

describe('headSync', () => {
  it('returns [] when the head is in sync', () => {
    assert.deepEqual(headSync({ characters: [moHead()], snapshots: moSnaps() }), []);
  });
  it('reports as_of pointing at an older snapshot', () => {
    const f = headSync({ characters: [moHead({ as_of: `[[${MO}]]` })], snapshots: moSnaps() });
    assert.deepEqual(f, [{ kind: 'SYNC', character: 'Mo', detail: `as_of -> ${MO} but newest baseline/actual is ${MO2}` }]);
  });
  it('reports as_of none when missing', () => {
    const f = headSync({ characters: [moHead({ as_of: undefined })], snapshots: moSnaps() });
    assert.equal(f.length, 1);
    assert.match(f[0].detail, /^as_of -> none but newest/);
  });
  it('reports a differing realm_tier', () => {
    const f = headSync({ characters: [moHead({ realm_tier: 3 })], snapshots: moSnaps() });
    assert.deepEqual(f, [{ kind: 'SYNC', character: 'Mo', detail: `realm_tier 3 != 4 (as_of ${MO2})` }]);
  });
  it('compares stat_* keys present on the snapshot', () => {
    const s = moSnaps();
    s[1].fm.stat_str = 12;
    const f = headSync({ characters: [moHead({ stat_str: 10 })], snapshots: s });
    assert.deepEqual(f.map((x) => x.detail), [`stat_str 10 != 12 (as_of ${MO2})`]);
  });
  it('never compares allies or faction', () => {
    const s = moSnaps();
    s[1].fm.allies = ['[[A]]'];
    s[1].fm.faction = '[[Sect]]';
    assert.deepEqual(headSync({ characters: [moHead({ allies: ['[[B]]'], faction: '[[Other]]' })], snapshots: s }), []);
  });
  it('ignores a backfilled actual with a lower t_sort', () => {
    const s = [...moSnaps(), snap('mo_y0001d200_b01c005_actual', { character: '[[Mo]]', track: 'actual', t_sort: 1200, realm_tier: 3 })];
    assert.deepEqual(headSync({ characters: [moHead()], snapshots: s }), []);
  });
  it('accepts as_of -> a baseline _r2 that supersedes the original', () => {
    const s = [
      snap(MO, { character: '[[Mo]]', t_sort: 1000, realm_tier: 2 }),
      snap(`${MO}_r2`, { character: '[[Mo]]', t_sort: 1000, realm_tier: 2, revision: 2, supersedes: `[[${MO}]]` }),
    ];
    const c = head('Mo', { sheet_detail: 'full', as_of: `[[${MO}_r2]]`, realm_tier: 2, t_sort: 1000 });
    assert.deepEqual(headSync({ characters: [c], snapshots: s }), []);
  });
  it('reports as_of -> the superseded original', () => {
    const s = [
      snap(MO, { character: '[[Mo]]', t_sort: 1000, realm_tier: 2 }),
      snap(`${MO}_r2`, { character: '[[Mo]]', t_sort: 1000, realm_tier: 2, revision: 2, supersedes: `[[${MO}]]` }),
    ];
    const c = head('Mo', { sheet_detail: 'full', as_of: `[[${MO}]]`, realm_tier: 2, t_sort: 1000 });
    assert.deepEqual(headSync({ characters: [c], snapshots: s }).map((x) => x.detail),
      [`as_of -> ${MO} but newest baseline/actual is ${MO}_r2`]);
  });
  it('ignores a newer planned snapshot', () => {
    const s = [...moSnaps(), snap('mo_y0005d000_b02c000_planned', { character: '[[Mo]]', track: 'planned', t_sort: 5000, realm_tier: 7 })];
    assert.deepEqual(headSync({ characters: [moHead()], snapshots: s }), []);
  });
  it('reports BASELINE for a full sheet without snapshots', () => {
    assert.deepEqual(headSync({ characters: [moHead()], snapshots: [] }),
      [{ kind: 'BASELINE', character: 'Mo', detail: 'full sheet has no canon baseline' }]);
  });
  it('returns [] for a line sheet without snapshots', () => {
    assert.deepEqual(headSync({ characters: [head('Mo', { sheet_detail: 'line' })], snapshots: [] }), []);
  });
  it('skips non-canon heads', () => {
    assert.deepEqual(headSync({ characters: [moHead({ status: 'draft' })], snapshots: [] }), []);
  });
});

// ---- mirrors, hints, drift (D-25, D-17) ----
describe('MIRROR_FIELDS', () => {
  it('mirrors allies, rivals, enemies, family and bonds only', () => {
    assert.deepEqual(MIRROR_FIELDS, { allies: 'allies', rivals: 'rivals', enemies: 'enemies', family: 'family', bonds: 'bonds' });
  });
});

describe('mirrorReport', () => {
  it('returns [] for mutual allies', () => {
    assert.deepEqual(mirrorReport({ characters: [head('A', { allies: ['[[B]]'] }), head('B', { allies: ['[[A|Ay]]'] })] }), []);
  });
  it('reports a one-sided rival', () => {
    assert.deepEqual(mirrorReport({ characters: [head('A', { rivals: ['[[B]]'] }), head('B', { rivals: [] })] }),
      [{ from: 'A', to: 'B', field: 'rivals' }]);
  });
  it('ignores mentors', () => {
    assert.deepEqual(mirrorReport({ characters: [head('A', { mentors: ['[[B]]'] }), head('B')] }), []);
  });
  it('ignores links to unknown characters', () => {
    assert.deepEqual(mirrorReport({ characters: [head('A', { allies: ['[[Unknown]]'] })] }), []);
  });
});

describe('loadFactions', () => {
  it('loads canon factions and skips sessions, decisions and parking', () => {
    const root = tmpVault({
      'series/demo/world/factions/Iron Sect.md': note('type: faction\nstatus: canon', '# Iron Sect\n'),
      'series/demo/world/factions/Draft Hall.md': note('type: faction\nstatus: draft', '# Draft Hall\n'),
      'series/demo/sessions/s.md': note('type: faction\nstatus: canon', '# s\n'),
      'series/demo/decisions/D-0001.md': note('type: faction\nstatus: canon', '# d\n'),
      'series/demo/parking/p.md': note('type: faction\nstatus: canon', '# p\n'),
    });
    assert.deepEqual(loadFactions(root, 'demo').map((f) => f.name), ['Iron Sect']);
  });
});

describe('castHints', () => {
  it('counts full, line, non-mc full and factions with cast', () => {
    const characters = [
      head('A', { sheet_detail: 'full', role: 'mc', faction: '[[Iron Sect]]' }),
      head('B', { sheet_detail: 'full', role: 'heroine', affiliations: ['[[Jade Hall]]'] }),
      head('C', { sheet_detail: 'line' }),
      head('D', { sheet_detail: 'full', status: 'draft', faction: '[[Empty Gate]]' }),
    ];
    const factions = ['Iron Sect', 'Jade Hall', 'Empty Gate'].map((name) => ({ rel: `${name}.md`, name, fm: {} }));
    assert.deepEqual(castHints({ characters, factions }), { full: 2, line: 1, nonMcFull: 1, factionsWithCast: 2, factionsTotal: 3 });
  });
});

describe('openQuestionsDrift', () => {
  const body = '# State\n\n## Open questions\n\n- [ ] one\n- [x] done\n';
  it('returns null when the field is not an integer', () => {
    assert.equal(openQuestionsDrift({}, body), null);
  });
  it('returns null when they match', () => {
    assert.equal(openQuestionsDrift({ open_questions: 1 }, body), null);
  });
  it('reports a mismatch', () => {
    assert.deepEqual(openQuestionsDrift({ open_questions: 2 }, body), { field: 2, body: 1 });
  });
});

describe('formatCast', () => {
  const hints = { full: 1, line: 2, nonMcFull: 0, factionsWithCast: 1, factionsTotal: 3 };
  it('prints OK and COUNT when clean', () => {
    assert.deepEqual(formatCast({ sync: [], mirrors: [], hints, drift: null }),
      ['OK head sheets in sync', 'COUNT full=1 line=2 non-mc-full=0 factions-with-cast=1/3']);
  });
  it('prints SYNC, BASELINE, MIRROR, COUNT and DRIFT in order', () => {
    const lines = formatCast({
      sync: [{ kind: 'SYNC', character: 'A', detail: 'realm_tier 3 != 4 (as_of x)' }, { kind: 'BASELINE', character: 'B', detail: 'full sheet has no canon baseline' }],
      mirrors: [{ from: 'A', to: 'B', field: 'rivals' }],
      hints,
      drift: { field: 2, body: 1 },
    });
    assert.deepEqual(lines, [
      'SYNC A: realm_tier 3 != 4 (as_of x)',
      'BASELINE B: full sheet has no canon baseline',
      'MIRROR A -> B (rivals) has no B -> A (info)',
      'COUNT full=1 line=2 non-mc-full=0 factions-with-cast=1/3',
      'DRIFT STATE open_questions=2 but ## Open questions has 1',
    ]);
  });
});

describe('canon-query cast', () => {
  it('reports a stale as_of', () => {
    const root = linWeiVault({
      [`${LW}/Lin Wei.md`]: note('type: character\nstatus: canon\nsheet_detail: full\nas_of: "[[lin-wei_y0001d000_b01c000_baseline]]"\nrealm: Qi Gathering\nrealm_tier: 2\nt_sort: 1000\nt_label: Y1', '# Lin Wei\n'),
    });
    const r = run(root, 'cast', '--series', 'demo');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^SYNC Lin Wei: as_of -> /m);
  });
  it('reports open_questions drift', () => {
    const root = tmpVault({
      'series/demo/STATE.md': note('type: state\nstatus: canon\nopen_questions: 2', '# State\n\n## Open questions\n\n- [ ] only one\n'),
    });
    const r = run(root, 'cast', '--series', 'demo');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^DRIFT STATE open_questions=2 but ## Open questions has 1$/m);
  });
  it('prints OK and zero counts for an empty cast', () => {
    const root = tmpVault({ 'series/demo/STATE.md': note('type: state\nstatus: canon', '# State\n'), 'series/demo/cast/.keep': '' });
    const r = run(root, 'cast', '--series', 'demo');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^OK head sheets in sync$/m);
    assert.match(r.stdout, /^COUNT full=0 line=0 non-mc-full=0 factions-with-cast=0\/0$/m);
  });
  it('prints JSON with --json', () => {
    const r = run(linWeiVault(), 'cast', '--series', 'demo', '--json');
    assert.equal(r.status, 0, r.stderr);
    const out = JSON.parse(r.stdout);
    assert.equal(out.series, 'demo');
    for (const k of ['sync', 'mirrors', 'hints', 'drift']) assert.ok(k in out, k);
  });
});

describe('activeSnapshots', () => {
  const names = (list) => list.map((s) => s.basename);
  const planned = (basename, fm = {}) => snap(basename, { track: 'planned', status: 'proposed', t_sort: 1000, ...fm });
  const both = ['baseline', 'planned'];

  it('drops rejected, superseded, wrong-track, non-integer t_sort and replaced snapshots', () => {
    const list = [
      planned('keep'),
      planned('rejected', { status: 'rejected' }),
      planned('superseded', { status: 'superseded' }),
      planned('wrong-track', { track: 'actual' }),
      planned('no-time', { t_sort: '1000' }),
      planned('old'),
      planned('new', { supersedes: '[[old]]' }),
      { ...planned('not-a-snapshot'), fm: { type: 'character', track: 'planned', t_sort: 1 } },
    ];
    assert.deepEqual(names(activeSnapshots(list, both)), ['keep', 'new']);
  });

  it('drops proposed snapshots before building the supersedes set when canonOnly', () => {
    const list = [
      snap('canon-old', { t_sort: 0 }),
      snap('proposed-new', { t_sort: 0, status: 'proposed', supersedes: 'canon-old' }),
    ];
    assert.deepEqual(names(activeSnapshots(list, ['baseline'], { canonOnly: true })), ['canon-old']);
    assert.deepEqual(names(activeSnapshots(list, ['baseline'])), ['proposed-new']);
  });

  it('a rejected _r2 leaves _r1 live', () => {
    const list = [planned('a'), planned('a_r2', { status: 'rejected', supersedes: 'a' })];
    assert.deepEqual(names(activeSnapshots(list, both)), ['a']);
  });

  it('keeps only the newest of a planned revision chain', () => {
    const list = [planned('a'), planned('a_r2', { supersedes: 'a' }), planned('a_r3', { supersedes: 'a_r2' })];
    assert.deepEqual(names(activeSnapshots(list, both)), ['a_r3']);
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  ID_RE, GATE_LABELS, WORLD_STAGES, SYSTEM_STAGES, parseChecklist, loadGateItems,
  collectCoverage, rollup, stageProgress, formatReport, formatStages,
} from '../lib/readiness.mjs';
import { CHECKLIST_LINE_RE, completeFacetDirs } from '../lib/facets.mjs';
import { readNote } from '../lib/canon.mjs';

// Temp vault built from INLINE string fixtures (never .md files in the repo).
function tmpVault(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pfs-readiness-'));
  for (const [rel, content] of Object.entries(files)) {
    const p = path.join(dir, ...rel.split('/'));
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content);
  }
  return dir;
}

const note = (fm, body = '# Note\n') => '---\n' + fm + '\n---\n' + body;

const CORE_WORLD = [
  '# Core world checklist',
  '',
  '## Core fantasy',
  '- [ ] CW-01 [G1] The core fantasy is stated.',
  '- [ ] CW-03 [G1] The reader promise is stated.',
  '## Geography',
  '- [ ] CW-02 [G1] A map exists.',
  '- [ ] CW-09 [G1] Old item (retired)',
  '',
].join('\n');

const CORE_PROG = note('type: facet-part\nstatus: canon', [
  '# Core progression: checklist',
  '',
  '- [ ] CP-03 [G2] The power ceiling is declared.',
  '- [ ] CP-13 [G3] Reader-pickable paths exist.',
  '',
].join('\n'));

function cliVault(extra = {}) {
  return tmpVault({
    'series/ACTIVE.md': note('active: "demo"', '# Active\n'),
    '_studio/checklists/core-world.md': CORE_WORLD,
    '_studio/facets/_core-progression/checklist.md': CORE_PROG,
    'series/demo/STATE.md': note('type: state\nstatus: canon\nfacets: []\ngate_g1: in-progress\ngate_g2: not-started\ngate_g3: not-started\ngate_waived: [CW-03]', '# State\n'),
    'series/demo/world/Core Fantasy.md': note('type: world\nstatus: canon\ncovers: [CW-01, XR-99]'),
    ...extra,
  });
}

// ---------------------------------------------------------------- constants
describe('constants', () => {
  it('ID_RE matches stable IDs only', () => {
    assert.ok(ID_RE.test('CW-01'));
    assert.ok(ID_RE.test('SXX-12'));
    assert.ok(!ID_RE.test('cw-01'));
    assert.ok(!ID_RE.test('CW-1'));
    assert.ok(!ID_RE.test('CW-01 '));
  });

  it('labels and stage lists', () => {
    assert.equal(GATE_LABELS.G1, 'World');
    assert.equal(GATE_LABELS.G3, 'Reader-playability');
    assert.equal(WORLD_STAGES[0], 'core-fantasy');
    assert.equal(WORLD_STAGES.length, 7);
    assert.deepEqual(Object.keys(SYSTEM_STAGES), ['ceiling', 'ladder', 'costs', 'paths', 'resources', 'cross-tier']);
    assert.deepEqual(SYSTEM_STAGES['cross-tier'], ['CP-10', 'CP-12']);
  });
});

// ---------------------------------------------------------------- parseChecklist
describe('parseChecklist', () => {
  it('parses sections and retired flags', () => {
    const items = parseChecklist('## Core fantasy\n- [ ] CW-01 [G1] A.\n## Geography\n- [ ] CW-02 [G1] B (retired)\n', 'x.md');
    assert.equal(items.length, 2);
    assert.deepEqual(items[0], { id: 'CW-01', gate: 'G1', text: 'A.', section: 'core-fantasy', retired: false, source: 'x.md' });
    assert.equal(items[1].section, 'geography');
    assert.equal(items[1].retired, true);
  });

  it('tolerates CRLF and ignores non-item lines', () => {
    const items = parseChecklist('# T\r\n\r\nintro\r\n- [ ] CP-01 [G2] Ladder.\r\n- [x] CP-02 [G2] Done?\r\n', 'y.md');
    assert.equal(items.length, 1);
    assert.equal(items[0].text, 'Ladder.');
    assert.equal(items[0].section, null);
  });
});

// ---------------------------------------------------------------- loadGateItems
describe('loadGateItems', () => {
  it('reads studio, core and declared facet checklists; drops retired', () => {
    const root = tmpVault({
      '_studio/checklists/core-world.md': CORE_WORLD,
      '_studio/facets/_core-progression/checklist.md': CORE_PROG,
      '_studio/facets/skin.xianxia/checklist.md': '- [ ] SX-01 [G1] Sects.\n',
      '_studio/facets/skin.other/checklist.md': '- [ ] SO-01 [G1] Not declared.\n',
    });
    const { items, warnings } = loadGateItems(root, ['_core-progression', 'skin.xianxia']);
    assert.deepEqual(items.map((i) => i.id), ['CW-01', 'CW-03', 'CW-02', 'CP-03', 'CP-13', 'SX-01']);
    assert.equal(items[0].source, '_studio/checklists/core-world.md');
    assert.equal(items[5].source, '_studio/facets/skin.xianxia/checklist.md');
    assert.deepEqual(warnings, []);
  });

  it('warns on unknown facet and missing studio dir is silent', () => {
    const root = tmpVault({ '_studio/facets/_core-progression/checklist.md': CORE_PROG });
    const { items, warnings } = loadGateItems(root, ['skin.nope']);
    assert.deepEqual(items.map((i) => i.id), ['CP-03', 'CP-13']);
    assert.deepEqual(warnings, ['unknown facet: skin.nope']);
  });

  it('warns on duplicate IDs; first occurrence wins', () => {
    const root = tmpVault({
      '_studio/checklists/a.md': '- [ ] CW-01 [G1] First.\n',
      '_studio/checklists/b.md': '- [ ] CW-01 [G1] Second.\n',
    });
    const { items, warnings } = loadGateItems(root, []);
    assert.equal(items.length, 1);
    assert.equal(items[0].text, 'First.');
    assert.deepEqual(warnings, ['duplicate checklist ID CW-01 in _studio/checklists/b.md']);
  });
});

// ---------------------------------------------------------------- collectCoverage
describe('collectCoverage', () => {
  it('counts only canon notes outside sessions/decisions/parking and STATE', () => {
    const root = tmpVault({
      'series/demo/STATE.md': note('type: state\nstatus: canon\ncovers: [CW-05]'),
      'series/demo/world/A.md': note('type: world\nstatus: canon\ncovers: [CW-01]'),
      'series/demo/world/B.md': note('type: world\nstatus: draft\ncovers: [CW-02]'),
      'series/demo/sessions/s.md': note('type: session\nstatus: canon\ncovers: [CW-03]'),
      'series/demo/parking/p.md': note('type: parking\nstatus: canon\ncovers: [CW-04]'),
      'series/demo/decisions/D-0001.md': note('type: decision\nstatus: canon\ncovers: [CW-06]'),
    });
    const { coverage, malformed } = collectCoverage(root, 'demo');
    assert.deepEqual([...coverage.keys()], ['CW-01']);
    assert.deepEqual(coverage.get('CW-01'), [{ rel: 'series/demo/world/A.md', needsReview: false }]);
    assert.deepEqual(malformed, []);
  });

  it('accepts scalar covers, flags needs_review and reports malformed IDs', () => {
    const root = tmpVault({
      'series/demo/world/A.md': note('type: world\nstatus: canon\ncovers: CW-01\nneeds_review: true'),
      'series/demo/world/B.md': note('type: world\nstatus: canon\ncovers: [cw-2, CW-01]'),
    });
    const { coverage, malformed } = collectCoverage(root, 'demo');
    assert.deepEqual(coverage.get('CW-01'), [
      { rel: 'series/demo/world/A.md', needsReview: true },
      { rel: 'series/demo/world/B.md', needsReview: false },
    ]);
    assert.deepEqual(malformed, [{ id: 'cw-2', rel: 'series/demo/world/B.md' }]);
  });
});

// ---------------------------------------------------------------- rollup
const ITEMS = [
  { id: 'CW-01', gate: 'G1', text: 'A.', section: 'core-fantasy', retired: false, source: '_studio/checklists/core-world.md' },
  { id: 'CW-02', gate: 'G1', text: 'B.', section: 'geography', retired: false, source: '_studio/checklists/core-world.md' },
  { id: 'CW-03', gate: 'G1', text: 'C.', section: 'core-fantasy', retired: false, source: '_studio/checklists/core-world.md' },
  { id: 'CP-03', gate: 'G2', text: 'Ceiling.', section: null, retired: false, source: '_studio/facets/_core-progression/checklist.md' },
  { id: 'SX-06', gate: 'G2', text: 'Sects.', section: null, retired: false, source: '_studio/facets/skin.xianxia/checklist.md' },
  { id: 'CP-13', gate: 'G3', text: 'Paths.', section: null, retired: false, source: '_studio/facets/_core-progression/checklist.md' },
];

describe('rollup', () => {
  it('splits covered, waived and missing per gate', () => {
    const coverage = new Map([['CW-01', [{ rel: 'series/demo/world/A.md', needsReview: false }]]]);
    const r = rollup({ items: ITEMS, coverage, malformed: [], waived: ['CW-03'], stateFm: { gate_g1: 'in-progress' } });
    assert.deepEqual(Object.keys(r.gates), ['G1', 'G2', 'G3', 'G4', 'G5', 'G6']);
    const g1 = r.gates.G1;
    assert.equal(g1.label, 'World');
    assert.equal(g1.state, 'in-progress');
    assert.equal(g1.total, 3);
    assert.deepEqual(g1.covered.map((c) => c.id), ['CW-01']);
    assert.deepEqual(g1.covered[0].notes, ['series/demo/world/A.md']);
    assert.deepEqual(g1.waived.map((c) => c.id), ['CW-03']);
    assert.deepEqual(g1.missing.map((c) => c.id), ['CW-02']);
    assert.equal(g1.resolved, 2);
    assert.equal(g1.pct, 66);
    assert.equal(r.gates.G2.state, 'unknown');
  });

  it('covered and waived counts once as covered with alsoWaived', () => {
    const coverage = new Map([['CW-01', [{ rel: 'a.md', needsReview: true }]]]);
    const r = rollup({ items: ITEMS, coverage, malformed: [], waived: ['CW-01'], stateFm: {}, gates: ['G1'] });
    const g1 = r.gates.G1;
    assert.deepEqual(Object.keys(r.gates), ['G1']);
    assert.equal(g1.covered.length, 1);
    assert.equal(g1.covered[0].alsoWaived, true);
    assert.equal(g1.covered[0].needsReview, true);
    assert.equal(g1.waived.length, 0);
    assert.equal(g1.resolved, 1);
  });

  it('reports stray, malformed and unknown waived IDs; never counts them', () => {
    const coverage = new Map([
      ['XR-02', [{ rel: 'series/demo/world/Foo.md', needsReview: false }]],
      ['CP-13', [{ rel: 'series/demo/system/P.md', needsReview: false }]],
    ]);
    const r = rollup({
      items: ITEMS, coverage, malformed: [{ id: 'cw-2', rel: 'series/demo/world/B.md' }],
      waived: ['ZZ-01'], stateFm: {}, gates: ['G1'],
    });
    assert.deepEqual(r.stray, [
      { id: 'XR-02', rel: 'series/demo/world/Foo.md', why: 'not in this series checklists' },
      { id: 'cw-2', rel: 'series/demo/world/B.md', why: 'malformed' },
      { id: 'ZZ-01', rel: 'STATE.md gate_waived', why: 'not in this series checklists' },
    ]);
    assert.equal(r.gates.G1.resolved, 0);
  });

  it('empty gate has pct null', () => {
    const r = rollup({ items: ITEMS, coverage: new Map(), malformed: [], waived: [], stateFm: {}, gates: ['G4'] });
    assert.equal(r.gates.G4.total, 0);
    assert.equal(r.gates.G4.pct, null);
  });
});

// ---------------------------------------------------------------- stageProgress
describe('stageProgress', () => {
  it('counts world sections and system CP groups and picks next stages', () => {
    const coverage = new Map([['CW-01', [{ rel: 'a.md', needsReview: false }]], ['CP-03', [{ rel: 'b.md', needsReview: false }]]]);
    const p = stageProgress({ items: ITEMS, coverage, waived: ['CW-03'] });
    assert.equal(p.world.length, WORLD_STAGES.length);
    assert.deepEqual(p.world[0], { stage: 'core-fantasy', resolved: 2, total: 2 });
    assert.deepEqual(p.world[1], { stage: 'geography', resolved: 0, total: 1 });
    assert.deepEqual(p.system[0], { stage: 'ceiling', resolved: 1, total: 1 });
    assert.deepEqual(p.system[3], { stage: 'paths', resolved: 0, total: 1 });
    assert.deepEqual(p.next, { world: 'geography', system: 'paths' });
  });

  it('next is none when everything is resolved', () => {
    const p = stageProgress({ items: [], coverage: new Map(), waived: [] });
    assert.deepEqual(p.next, { world: 'none', system: 'none' });
  });
});

// ---------------------------------------------------------------- formatting
describe('formatReport and formatStages', () => {
  it('prints exact gate, item, stray, ready and warn lines', () => {
    const coverage = new Map([
      ['CW-01', [{ rel: 'series/demo/world/Core Fantasy.md', needsReview: true }, { rel: 'series/demo/world/B.md', needsReview: false }]],
      ['CP-03', [{ rel: 'series/demo/system/C.md', needsReview: false }]],
      ['XR-02', [{ rel: 'series/demo/world/Foo.md', needsReview: false }]],
    ]);
    const r = rollup({ items: ITEMS, coverage, malformed: [], waived: ['CW-01', 'SX-06'], stateFm: { gate_g1: 'in-progress', gate_g2: 'in-progress', gate_g4: 'not-started' }, gates: ['G1', 'G2', 'G4'] });
    const lines = formatReport({ ...r, warnings: ['unknown facet: skin.nope'] });
    assert.ok(lines.includes('G1 World: 1/3 resolved (1 covered, 0 waived, 2 missing) | gate_g1=in-progress'));
    assert.ok(lines.includes('COVERED CW-01 [core-fantasy] A. <- series/demo/world/Core Fantasy.md, series/demo/world/B.md (needs review) (also waived)'));
    assert.ok(lines.includes('MISSING CW-02 [geography] B.'));
    assert.ok(lines.includes('COVERED CP-03 [_core-progression] Ceiling. <- series/demo/system/C.md'));
    assert.ok(lines.includes('WAIVED  SX-06 [skin.xianxia] Sects.'));
    assert.ok(lines.includes('G4 Cast: no items | gate_g4=not-started'));
    assert.ok(lines.includes('STRAY   XR-02 in series/demo/world/Foo.md (not in this series checklists)'));
    assert.ok(lines.includes('READY G2: 100% resolved, gate_g2=in-progress; suggest /pfs:promote --direct pass gate G2'));
    assert.ok(!lines.some((l) => l.startsWith('READY G1')));
    assert.ok(lines.includes('WARN unknown facet: skin.nope'));
    assert.ok(lines.indexOf('STRAY   XR-02 in series/demo/world/Foo.md (not in this series checklists)') > lines.indexOf('G4 Cast: no items | gate_g4=not-started'));
  });

  it('no READY line for passed or overridden gates; null section uses basename', () => {
    const items = [{ id: 'XX-01', gate: 'G1', text: 'T.', section: null, retired: false, source: '_studio/checklists/extra.md' }];
    const r = rollup({ items, coverage: new Map(), malformed: [], waived: ['XX-01'], stateFm: { gate_g1: 'passed' }, gates: ['G1'] });
    const lines = formatReport({ ...r, warnings: [] });
    assert.ok(lines.includes('WAIVED  XX-01 [extra] T.'));
    assert.ok(!lines.some((l) => l.startsWith('READY')));
  });

  it('formatStages prints STAGE and NEXT lines', () => {
    const p = stageProgress({ items: ITEMS, coverage: new Map(), waived: ['CW-01'] });
    const lines = formatStages(p);
    assert.equal(lines[0], 'STAGE world core-fantasy 1/2');
    assert.ok(lines.includes('STAGE system ceiling 0/1'));
    assert.ok(lines.includes('NEXT world core-fantasy'));
    assert.ok(lines.includes('NEXT system ceiling'));
  });
});

// ---------------------------------------------------------------- CLI
const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'readiness.mjs');
const run = (root, ...args) => spawnSync(process.execPath, [CLI, ...args, '--root', root], { encoding: 'utf8' });

describe('readiness CLI', () => {
  it('prints the gate report for a series', () => {
    const r = run(cliVault(), '--series', 'demo');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /G1 World: 2\/3 resolved \(1 covered, 1 waived, 1 missing\)/);
    assert.match(r.stdout, /COVERED CW-01/);
    assert.match(r.stdout, /WAIVED {2}CW-03/);
    assert.match(r.stdout, /MISSING CW-02/);
    assert.match(r.stdout, /STRAY {3}XR-99/);
    assert.doesNotMatch(r.stdout, /CW-09/);
  });

  it('uses the active series when --series is omitted', () => {
    const r = run(cliVault());
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /G1 World: 2\/3 resolved/);
  });

  it('prints No active series. when there is none', () => {
    const r = run(tmpVault({ 'series/ACTIVE.md': note('active: ""', '# Active\n') }));
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), 'No active series.');
  });

  it('--stages prints stage progress instead of the report', () => {
    const r = run(cliVault(), '--series', 'demo', '--stages');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /NEXT system ceiling/);
    assert.match(r.stdout, /NEXT world geography/);
    assert.doesNotMatch(r.stdout, /G1 World/);
  });

  it('--json emits series, gates, stray, warnings and stages', () => {
    const r = run(cliVault(), '--series', 'demo', '--json', '--stages', '--gate', 'G1');
    assert.equal(r.status, 0, r.stderr);
    const j = JSON.parse(r.stdout);
    assert.equal(j.series, 'demo');
    assert.deepEqual(Object.keys(j.gates), ['G1']);
    assert.equal(j.gates.G1.resolved, 2);
    assert.equal(j.stray[0].id, 'XR-99');
    assert.deepEqual(j.warnings, []);
    assert.equal(j.stages.next.system, 'ceiling');
    const plain = JSON.parse(run(cliVault(), '--series', 'demo', '--json').stdout);
    assert.equal('stages' in plain, false);
  });

  it('runs with a missing STATE.md', () => {
    const root = cliVault();
    fs.rmSync(path.join(root, 'series', 'demo', 'STATE.md'));
    const r = run(root, '--series', 'demo');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /G1 World: 1\/3 resolved .*\| gate_g1=unknown/);
  });

  it('reports G4, G5 and G6 by default', () => {
    const root = tmpVault({
      'series/ACTIVE.md': note('active: "demo"', '# Active\n'),
      '_studio/checklists/core-cast.md': [
        '# Core cast checklist',
        '',
        '## Independence',
        '- [ ] CA-01 [G4] Non-MC characters have their own goals.',
        '- [ ] CA-02 [G4] A non-MC figure tops the ladder.',
        '',
      ].join('\n'),
      '_studio/checklists/core-protagonist.md': '# Core protagonist checklist\n\n## Premise\n- [ ] PC-01 [G5] A premise note exists.\n',
      '_studio/checklists/core-outline.md': '# Core outline checklist\n\n## Series arc\n- [ ] OL-01 [G6] A series arc exists.\n',
      '_studio/facets/_core-progression/checklist.md': CORE_PROG,
      '_studio/facets/relationship.harem/checklist.md': note('type: facet-part\nstatus: canon', '# Harem: checklist\n\n- [ ] HM-01 [G5] Each heroine has a want of her own.\n'),
      'series/demo/STATE.md': note('type: state\nstatus: canon\nfacets: [relationship.harem]\ngate_g1: not-started\ngate_g2: not-started\ngate_g3: not-started\ngate_g4: not-started\ngate_g5: not-started', '# State\n'),
      'series/demo/cast/rival.md': note('type: character\nstatus: canon\ncovers: [CA-01]'),
      'series/demo/story/demo-premise.md': note('type: premise\nstatus: canon\ncovers: [PC-01]'),
    });
    const r = run(root, '--series', 'demo');
    assert.equal(r.status, 0, r.stderr);
    assert.ok(r.stdout.includes('G4 Cast: 1/2 resolved (1 covered, 0 waived, 1 missing) | gate_g4=not-started'), r.stdout);
    assert.ok(r.stdout.includes('G5 Protagonist: 1/2 resolved (1 covered, 0 waived, 1 missing) | gate_g5=not-started'), r.stdout);
    assert.match(r.stdout, /COVERED CA-01/);
    assert.match(r.stdout, /COVERED PC-01/);
    assert.match(r.stdout, /MISSING HM-01/);
    assert.ok(r.stdout.includes('G6 Outline: 0/1 resolved'), r.stdout);
  });

  it('exits 2 on bad gate, bad slug, missing folder and unknown flag', () => {
    const root = cliVault();
    assert.equal(run(root, '--series', 'demo', '--gate', 'G9').status, 2);
    assert.equal(run(root, '--series', 'Bad Slug').status, 2);
    assert.equal(run(root, '--series', 'nope').status, 2);
    assert.equal(run(root, '--series', 'demo', '--bogus').status, 2);
  });
});

// ---------------------------------------------------------------- real checklists (presence checks)
describe('real checklists', () => {
  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  const coreRel = '_studio/checklists/core-world.md';
  const coreText = fs.readFileSync(path.join(repoRoot, ...coreRel.split('/')), 'utf8');

  it('core-world.md is a CW gate-checklist', () => {
    const { fm } = readNote(coreText);
    assert.equal(fm.type, 'gate-checklist');
    assert.equal(fm.checklist_prefix, 'CW');
  });

  it('core-world items are well-formed, sequential CW G1 items', () => {
    const lines = coreText.split(/\r?\n/).filter((l) => l.startsWith('- ['));
    assert.ok(lines.length >= 17);
    lines.forEach((l, i) => {
      const m = CHECKLIST_LINE_RE.exec(l);
      assert.ok(m, `bad checklist line: ${l}`);
      assert.equal(m[1], `CW-${String(i + 1).padStart(2, '0')}`);
      assert.equal(m[2], 'G1');
    });
  });

  it('core-world sections equal the world stages', () => {
    const sections = new Set(parseChecklist(coreText, coreRel).map((it) => it.section));
    assert.deepEqual([...sections].sort(), [...WORLD_STAGES].sort());
  });

  it('core-cast.md has exactly CA-01..CA-05, all G4, in the expected sections', () => {
    const rel = '_studio/checklists/core-cast.md';
    const text = fs.readFileSync(path.join(repoRoot, ...rel.split('/')), 'utf8');
    assert.equal(readNote(text).fm.checklist_prefix, 'CA');
    const items = parseChecklist(text, rel);
    assert.deepEqual(items.map((it) => it.id), ['CA-01', 'CA-02', 'CA-03', 'CA-04', 'CA-05']);
    assert.ok(items.every((it) => it.gate === 'G4'));
    assert.deepEqual(items.map((it) => it.section), ['independence', 'independence', 'factions', 'relationships', 'archive']);
  });

  const realItems = (rel) => parseChecklist(fs.readFileSync(path.join(repoRoot, ...rel.split('/')), 'utf8'), rel);

  it('core-protagonist.md has exactly PC-01..PC-07, all G5', () => {
    const rel = '_studio/checklists/core-protagonist.md';
    const text = fs.readFileSync(path.join(repoRoot, ...rel.split('/')), 'utf8');
    assert.equal(readNote(text).fm.checklist_prefix, 'PC');
    const items = parseChecklist(text, rel);
    assert.deepEqual(items.map((it) => it.id), ['PC-01', 'PC-02', 'PC-03', 'PC-04', 'PC-05', 'PC-06', 'PC-07']);
    assert.ok(items.every((it) => it.gate === 'G5'));
  });

  it('core-outline.md has exactly OL-01..OL-07, all G6', () => {
    const rel = '_studio/checklists/core-outline.md';
    const text = fs.readFileSync(path.join(repoRoot, ...rel.split('/')), 'utf8');
    assert.equal(readNote(text).fm.checklist_prefix, 'OL');
    const items = parseChecklist(text, rel);
    assert.deepEqual(items.map((it) => it.id), ['OL-01', 'OL-02', 'OL-03', 'OL-04', 'OL-05', 'OL-06', 'OL-07']);
    assert.ok(items.every((it) => it.gate === 'G6'));
  });

  it('harem heroine items are G5, HM-07 stays G2 and none are G4', () => {
    const items = realItems('_studio/facets/relationship.harem/checklist.md');
    const gates = Object.fromEntries(items.map((it) => [it.id, it.gate]));
    for (const id of ['HM-01', 'HM-02', 'HM-03', 'HM-04', 'HM-05', 'HM-06', 'HM-08', 'HM-09', 'HM-10']) {
      assert.equal(gates[id], 'G5', id);
    }
    assert.equal(gates['HM-07'], 'G2');
    assert.ok(!items.some((it) => it.gate === 'G4'));
  });

  it('gacha-roster unit items stay at G4', () => {
    const items = realItems('_studio/facets/relationship.gacha-roster/checklist.md');
    const gates = Object.fromEntries(items.map((it) => [it.id, it.gate]));
    for (const id of ['GR-05', 'GR-07', 'GR-08', 'GR-09']) assert.equal(gates[id], 'G4', id);
  });

  it('IDs are unique across studio and facet checklists', () => {
    const files = fs.readdirSync(path.join(repoRoot, '_studio', 'checklists'))
      .filter((n) => n.endsWith('.md')).map((n) => `_studio/checklists/${n}`);
    for (const id of completeFacetDirs(repoRoot)) files.push(`_studio/facets/${id}/checklist.md`);
    const seen = new Map();
    for (const rel of files) {
      const p = path.join(repoRoot, ...rel.split('/'));
      if (!fs.existsSync(p)) continue;
      for (const it of parseChecklist(fs.readFileSync(p, 'utf8'), rel)) {
        assert.ok(!seen.has(it.id), `${it.id} in ${rel} also in ${seen.get(it.id)}`);
        seen.set(it.id, rel);
      }
    }
  });

  it('loadGateItems loads the real core lists without warnings', () => {
    const { items, warnings } = loadGateItems(repoRoot, []);
    assert.deepEqual(warnings, []);
    assert.ok(items.filter((it) => it.gate === 'G1').length >= 17);
    assert.ok(items.filter((it) => it.gate === 'G2').length >= 12);
  });
});

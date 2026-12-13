import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const hook = path.join(repoRoot, 'scripts', 'session-start.mjs');

const ACTIVE = (slug) => ['---', 'type: index', `active: "${slug}"`, '---', '# Active series', ''].join('\n');

const STATE = [
  '---',
  'type: state',
  'status: canon',
  'schema_version: 1',
  'series: demo',
  'display_name: "Demo"',
  'logline: "A test."',
  'phase: premise',
  'facets: []',
  'tone: unset',
  'heat: unset',
  'primary_axis: unset',
  'gate_g1: not-started',
  'gate_g2: not-started',
  'gate_g3: not-started',
  'gate_g4: not-started',
  'gate_g5: not-started',
  'gate_g6: not-started',
  '---',
  '# Demo: series state',
  '',
  '## Open questions',
  '',
  '- [ ] OQ-01 How finite is qi?',
  '- [x] OQ-02 Is there a sky?',
  '',
].join('\n');

const decision = (id, outcome, title, area) =>
  [
    '---',
    'type: decision',
    `status: ${outcome === 'accepted' ? 'canon' : outcome}`,
    'schema_version: 1',
    'series: demo',
    `decision_id: ${id}`,
    `outcome: ${outcome}`,
    ...(area ? [`area: ${area}`] : []),
    'session_date: 2026-12-10',
    '---',
    `# ${id}: ${title}`,
    '',
    'Body.',
    '',
  ].join('\n');

const SESSION = [
  '---',
  'type: session',
  'status: draft',
  'schema_version: 1',
  'series: demo',
  'session_date: 2026-12-10',
  '---',
  '# Session 2026-12-10',
  '',
  '## Proposals',
  '',
  '### P1: Qi is finite',
  'Ruling: accepted -> [[demo-D-0001-qi-is-finite]]',
  '',
  '### P2: Sky whales',
  'Ruling: open',
  '',
  '### P3: Mirror sect',
  'Ruling: open',
  '',
].join('\n');

const temps = [];
function vault() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pfs-ss-'));
  temps.push(tmp);
  return tmp;
}
function write(root, rel, content) {
  const p = path.join(root, ...rel.split('/'));
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}
function demoVault({ withState = true } = {}) {
  const root = vault();
  write(root, 'series/ACTIVE.md', ACTIVE('demo'));
  if (withState) write(root, 'series/demo/STATE.md', STATE);
  else fs.mkdirSync(path.join(root, 'series', 'demo'), { recursive: true });
  write(root, 'series/demo/decisions/demo-D-0001-qi-is-finite.md', decision('D-0001', 'accepted', 'Qi is finite', 'system'));
  write(root, 'series/demo/decisions/demo-D-0002-free-energy-sects.md', decision('D-0002', 'rejected', 'Free-energy sects'));
  write(root, 'series/demo/decisions/demo-D-0003-tournament-arc.md', decision('D-0003', 'parked', 'Tournament arc'));
  write(root, 'series/demo/sessions/2026-12-10-demo.md', SESSION);
  return root;
}
function run(root, input = '{"source":"startup"}') {
  const r = spawnSync(process.execPath, [hook], {
    input,
    env: { ...process.env, CLAUDE_PROJECT_DIR: root },
    encoding: 'utf8',
  });
  assert.equal(r.status, 0, r.stderr);
  const j = JSON.parse(r.stdout);
  assert.equal(j.hookSpecificOutput.hookEventName, 'SessionStart');
  return j.hookSpecificOutput.additionalContext;
}

after(() => {
  for (const t of temps) fs.rmSync(t, { recursive: true, force: true });
});

describe('session-start hook', () => {
  it('injects the D-14 status line for the active series', () => {
    const ctx = run(demoVault());
    assert.match(ctx, /^Status line: Series: demo · last: D-0003 · 1 open questions · 2 unpromoted proposals$/m);
    assert.match(ctx, /^Active series: demo \("Demo"\); logline: A test\.$/m);
    assert.match(ctx, /^Open questions \(1\): OQ-01 How finite is qi\?$/m);
    assert.match(ctx, /^Unpromoted proposals: 2 in \[\[2026-12-10-demo\]\]$/m);
  });

  it('lists recent and rejected/parked decisions newest first', () => {
    const ctx = run(demoVault());
    assert.ok(ctx.includes('Recently rejected/parked: D-0003 parked "Tournament arc"; D-0002 rejected "Free-energy sects"'), ctx);
    assert.ok(ctx.includes('Recent decisions: D-0003 parked "Tournament arc"'), ctx);
    assert.ok(ctx.includes('D-0001 accepted "Qi is finite" (system)'), ctx);
    assert.ok(ctx.includes('facets=unset'), ctx);
    assert.ok(ctx.includes('gates G1=not-started G2=not-started'), ctx);
    assert.ok(ctx.includes('Read series/demo/STATE.md before series work.'), ctx);
  });

  it('names the source on the first line', () => {
    const root = demoVault();
    assert.equal(run(root, '{"source":"compact"}').split('\n')[0], 'PFS series context (SessionStart: compact)');
    assert.equal(run(root, '{"source":"fork"}').split('\n')[0], 'PFS series context (SessionStart: fork)');
  });

  it('reports no active series when ACTIVE.md is missing or empty', () => {
    assert.equal(run(vault()), 'PFS: no active series (series/ACTIVE.md empty or missing).');
    const root = vault();
    write(root, 'series/ACTIVE.md', ACTIVE(''));
    assert.equal(run(root), 'PFS: no active series (series/ACTIVE.md empty or missing).');
  });

  it('reports a bad slug or a missing folder', () => {
    const a = vault();
    write(a, 'series/ACTIVE.md', ACTIVE('Bad Slug'));
    assert.ok(run(a).startsWith('PFS: series/ACTIVE.md names "Bad Slug"'));
    const b = vault();
    write(b, 'series/ACTIVE.md', ACTIVE('ghost'));
    assert.ok(run(b).startsWith('PFS: series/ACTIVE.md names "ghost"'));
  });

  it('tolerates malformed stdin', () => {
    const ctx = run(demoVault(), 'not json');
    assert.equal(ctx.split('\n')[0], 'PFS series context (SessionStart: startup)');
  });

  it('stays under 8000 characters with 500 decisions', () => {
    const root = demoVault();
    const long = 'x'.repeat(200);
    for (let i = 4; i < 504; i++) {
      const id = 'D-' + String(i).padStart(4, '0');
      const outcome = i % 3 === 0 ? 'rejected' : i % 3 === 1 ? 'parked' : 'accepted';
      write(root, `series/demo/decisions/demo-${id}-item.md`, decision(id, outcome, `${long} ${i}`, 'system'));
    }
    const ctx = run(root);
    assert.ok(ctx.length < 8000, `length ${ctx.length}`);
    assert.match(ctx, /^Status line: Series: demo · last: D-0503 · 1 open questions · 2 unpromoted proposals$/m);
    assert.ok(ctx.includes('...'), 'titles are cut');
  });

  it('reports a missing STATE.md', () => {
    const ctx = run(demoVault({ withState: false }));
    assert.ok(ctx.includes('STATE: missing (series/demo/STATE.md not found)'), ctx);
    assert.match(ctx, /^Active series: demo$/m);
  });
});

const NUDGE = 'Set it with /pfs:promote --direct set composition; facet menu in _studio/STUDIO.md.';
const facetModule = (id) => [
  '---', 'type: facet', 'status: canon', 'schema_version: 1', `facet_id: ${id}`, `facet_family: ${id.split('.')[0]}`,
  `display_name: "${id}"`, 'checklist_prefix: XX', 'conflicts_with: []', 'requires: []', '---', `# ${id}`, '',
].join('\n');
const withComposition = (facets, primary = 'unset', tone = 'alpha') => STATE
  .replace('facets: []', `facets: [${facets.map((f) => `"${f}"`).join(', ')}]`)
  .replace('tone: unset', `tone: ${tone}`)
  .replace('primary_axis: unset', `primary_axis: ${primary}`);
function compositionVault(state) {
  const root = demoVault();
  for (const id of ['progression.a', 'progression.b', 'interface.x', 'relationship.none', 'skin.s']) {
    write(root, `_studio/facets/${id}/MODULE.md`, facetModule(id));
  }
  write(root, 'series/demo/STATE.md', state);
  return root;
}

describe('session-start composition nudge (D-16)', () => {
  it('unset facets and tone add a line right after the status line', () => {
    const lines = run(demoVault()).split('\n');
    assert.match(lines[1], /^Status line: Series: demo · last: D-0003 · 1 open questions · 2 unpromoted proposals$/);
    assert.equal(lines[2], `Composition: unset (facets, tone). ${NUDGE}`);
  });

  it('a set composition adds no line, even with heat unset (D-17)', () => {
    const ctx = run(compositionVault(withComposition(['progression.a', 'interface.x', 'relationship.none', 'skin.s'])));
    assert.ok(!ctx.includes('Composition:'), ctx);
    assert.ok(ctx.includes('heat=unset'), ctx);
  });

  it('two progression facets without a primary axis ask for it', () => {
    const ctx = run(compositionVault(withComposition(['progression.a', 'progression.b', 'interface.x', 'relationship.none', 'skin.s'])));
    assert.ok(ctx.split('\n').includes(`Composition: unset (primary_axis). ${NUDGE}`), ctx);
    const set = run(compositionVault(withComposition(['progression.a', 'progression.b', 'interface.x', 'relationship.none', 'skin.s'], 'progression.b')));
    assert.ok(!set.includes('Composition:'), set);
  });

  it('works without _studio/facets and stays under the cap', () => {
    const root = demoVault();
    assert.ok(!fs.existsSync(path.join(root, '_studio', 'facets')));
    const ctx = run(root);
    assert.equal(ctx.split('\n')[0], 'PFS series context (SessionStart: startup)');
    assert.ok(ctx.includes('Composition: unset (facets, tone)'));
    assert.ok(ctx.length < 8000);
  });
});

describe('session-start heroine pacing (HER-07)', () => {
  const full = ['progression.a', 'interface.x', 'relationship.none', 'skin.s'];

  it('shows heroine_pacing beside heat', () => {
    const state = withComposition(full).replace('heat: unset', 'heat: sweet\nheroine_pacing: steady');
    const ctx = run(compositionVault(state));
    assert.ok(ctx.includes('heat=sweet; heroine_pacing=steady'), ctx);
  });

  it('shows unset for a STATE without the key', () => {
    const ctx = run(demoVault());
    assert.ok(ctx.includes('heat=unset; heroine_pacing=unset'), ctx);
  });

  it('an unset heroine_pacing adds no composition line', () => {
    const state = withComposition(full).replace('heat: unset', 'heat: unset\nheroine_pacing: unset');
    const ctx = run(compositionVault(state));
    assert.ok(ctx.includes('heroine_pacing=unset'), ctx);
    assert.ok(!ctx.includes('Composition:'), ctx);
  });
});

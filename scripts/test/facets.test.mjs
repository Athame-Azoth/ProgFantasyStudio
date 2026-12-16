import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  loadFacets, loadTones, completeFacetDirs, parseFacetList, checkComposition, formatFindings,
  missingComposition, FACET_PARTS, TONE_HEADINGS, CHECKLIST_LINE_RE, FACET_ID_RE, CORE_FACET, FAMILY_RULES,
} from '../lib/facets.mjs';
import { readNote } from '../lib/canon.mjs';
import { lintNote } from '../lib/frontmatter.mjs';
import { loadRegistry } from '../lib/schemas.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

// Temp vault built from INLINE string fixtures (never .md files in the repo).
const temps = [];
function tmpVault(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pfs-facets-'));
  temps.push(dir);
  for (const [rel, content] of Object.entries(files)) {
    const p = path.join(dir, ...rel.split('/'));
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content);
  }
  return dir;
}
after(() => {
  for (const t of temps) fs.rmSync(t, { recursive: true, force: true });
});

const list = (a) => `[${a.map((x) => `"${x}"`).join(', ')}]`;
const moduleNote = (id, { conflicts = [], requires = [] } = {}) => [
  '---',
  'type: facet',
  'status: canon',
  'schema_version: 1',
  `facet_id: ${id}`,
  `facet_family: ${id === CORE_FACET ? 'core' : id.split('.')[0]}`,
  `display_name: "${id}"`,
  'checklist_prefix: XX',
  `conflicts_with: ${list(conflicts)}`,
  `requires: ${list(requires)}`,
  '---',
  `# ${id}`,
  '',
  '## Summary',
  '',
  '## Combines with',
  '',
].join('\n');
const toneNote = (id) => [
  '---', 'type: tone', 'status: canon', 'schema_version: 1', `tone_id: ${id}`, `display_name: "${id}"`,
  'touchstones: ["A", "B"]', '---', `# ${id}`, '',
].join('\n');

const FIXTURE_FACETS = {
  'progression.a': {},
  'progression.b': {},
  'progression.c': { conflicts: ['progression.b'] },
  'interface.x': {},
  'interface.y': { conflicts: ['interface.x'] },
  'relationship.none': { conflicts: ['relationship.harem'] },
  'relationship.harem': { conflicts: ['relationship.none'] },
  'relationship.gacha-roster': {},
  'skin.s': {},
  'skin.t': { requires: ['skin.s'] },
};

function fixtureVault() {
  const files = {};
  for (const [id, opts] of Object.entries(FIXTURE_FACETS)) files[`_studio/facets/${id}/MODULE.md`] = moduleNote(id, opts);
  files['_studio/facets/skin.wip/conventions.md'] = '---\ntype: facet-part\n---\n# wip\n';
  files['_studio/tones/alpha.md'] = toneNote('alpha');
  return tmpVault(files);
}

describe('facets lib', () => {
  const root = fixtureVault();
  const catalog = loadFacets(root);
  const tones = loadTones(root);
  const check = (facets, extra = {}) => checkComposition({ facets, tone: 'alpha', primaryAxis: 'unset', ...extra }, catalog, tones);
  const base = ['progression.a', 'interface.x', 'relationship.none', 'skin.s'];

  it('exports the constants', () => {
    assert.equal(CORE_FACET, '_core-progression');
    assert.deepEqual(FACET_PARTS, ['conventions', 'checklist', 'sheet-fields', 'tropes', 'prompts']);
    assert.equal(TONE_HEADINGS.length, 12);
    assert.ok(FACET_ID_RE.test('skin.sci-fi') && FACET_ID_RE.test(CORE_FACET) && !FACET_ID_RE.test('foo.bar'));
    assert.ok(CHECKLIST_LINE_RE.test('- [ ] CR-01 [G2] Realm ladder named'));
    assert.deepEqual(FAMILY_RULES.interface, { min: 1, max: 1 });
    assert.equal(FAMILY_RULES.relationship.max, undefined);
  });

  it('missing dirs load as empty maps', () => {
    const empty = tmpVault({ 'x.txt': '' });
    assert.equal(loadFacets(empty).size, 0);
    assert.equal(loadTones(empty).size, 0);
    assert.deepEqual(completeFacetDirs(empty), []);
  });

  it('loads facets and tones, skipping folders without MODULE.md', () => {
    assert.equal(catalog.size, 10);
    assert.ok(!catalog.has('skin.wip'));
    assert.deepEqual(catalog.get('skin.t').requires, ['skin.s']);
    assert.equal(catalog.get('interface.y').family, 'interface');
    assert.ok(tones.has('alpha'));
    assert.deepEqual(completeFacetDirs(root), Object.keys(FIXTURE_FACETS).sort());
  });

  it('parseFacetList', () => {
    assert.deepEqual(parseFacetList('a, b,,unset'), ['a', 'b']);
    assert.deepEqual(parseFacetList(['a', '']), ['a']);
    assert.deepEqual(parseFacetList(undefined), []);
  });

  it('empty facets and unset tone report unset only', () => {
    assert.deepEqual(check([]).findings, [{ kind: 'unset', field: 'facets' }]);
    assert.deepEqual(check([], { tone: 'unset' }).findings, [{ kind: 'unset', field: 'facets' }, { kind: 'unset', field: 'tone' }]);
    assert.deepEqual(check([], { tone: null }).findings.map((f) => f.kind), ['unset', 'unset']);
  });

  it('unknown facet, unknown tone, listed core', () => {
    const r = check([...base, 'skin.zzz', CORE_FACET], { tone: 'beta' });
    assert.deepEqual(r.findings, [
      { kind: 'core' },
      { kind: 'unknown', id: 'skin.zzz' },
      { kind: 'unknown-tone', id: 'beta' },
    ]);
  });

  it('family cardinality', () => {
    const two = check(['progression.a', 'interface.x', 'interface.y', 'relationship.none', 'skin.s']).findings;
    assert.deepEqual(two.find((f) => f.kind === 'family'), { kind: 'family', family: 'interface', want: 'exactly 1', got: ['interface.x', 'interface.y'] });
    const noSkin = check(['progression.a', 'interface.x', 'relationship.none']).findings;
    assert.deepEqual(noSkin, [{ kind: 'family', family: 'skin', want: 'at least 1', got: [] }]);
  });

  it('relationship.harem + relationship.gacha-roster is fine (D-18)', () => {
    const r = check(['progression.a', 'interface.x', 'relationship.harem', 'relationship.gacha-roster', 'skin.s']);
    assert.deepEqual(r.findings, []);
  });

  it('relationship.none + relationship.gacha-roster is fine (author decision 2026-12-12)', () => {
    const r = check(['progression.a', 'interface.x', 'relationship.none', 'relationship.gacha-roster', 'skin.s']);
    assert.deepEqual(r.findings, []);
  });

  it('relationship.none + relationship.harem: one symmetric conflict', () => {
    const r = check(['progression.a', 'interface.x', 'relationship.none', 'relationship.harem', 'skin.s']);
    assert.deepEqual(r.findings, [{ kind: 'conflict', a: 'relationship.none', b: 'relationship.harem' }]);
  });

  it('one-sided conflicts_with is still reported once', () => {
    const r = check(['progression.b', 'progression.c', 'interface.x', 'relationship.none', 'skin.s'], { primaryAxis: 'progression.b' });
    assert.deepEqual(r.findings, [{ kind: 'conflict', a: 'progression.b', b: 'progression.c' }]);
  });

  it('requires', () => {
    const r = check(['progression.a', 'interface.x', 'relationship.none', 'skin.t']);
    assert.deepEqual(r.findings, [{ kind: 'requires', id: 'skin.t', missing: 'skin.s' }]);
  });

  it('primary axis ask, implied and invalid', () => {
    const mixed = ['progression.a', 'progression.b', 'interface.x', 'relationship.none', 'skin.s'];
    assert.deepEqual(check(mixed).findings, [{ kind: 'ask-primary', options: ['progression.a', 'progression.b'] }]);
    assert.deepEqual(check(mixed, { primaryAxis: 'progression.a' }).findings, []);
    const one = check(base);
    assert.deepEqual(one.findings, []);
    assert.equal(one.impliedPrimary, 'progression.a');
    const bad = check(base, { primaryAxis: 'progression.b' });
    assert.deepEqual(bad.findings, [{ kind: 'primary', id: 'progression.b' }]);
    assert.equal(bad.impliedPrimary, null);
  });

  it('formatFindings renders every kind', () => {
    const lines = formatFindings({
      findings: [
        { kind: 'unset', field: 'facets' },
        { kind: 'unset', field: 'tone' },
        { kind: 'core' },
        { kind: 'unknown', id: 'skin.zzz' },
        { kind: 'unknown-tone', id: 'beta' },
        { kind: 'family', family: 'interface', want: 'exactly 1', got: ['interface.x', 'interface.y'] },
        { kind: 'family', family: 'skin', want: 'at least 1', got: [] },
        { kind: 'conflict', a: 'interface.x', b: 'interface.y' },
        { kind: 'requires', id: 'skin.t', missing: 'skin.s' },
        { kind: 'primary', id: 'progression.b' },
        { kind: 'ask-primary', options: ['progression.a', 'progression.b'] },
      ],
      impliedPrimary: null,
    });
    assert.deepEqual(lines, [
      'UNSET facets',
      'UNSET tone',
      'WARN core _core-progression is implicit; do not list it',
      'WARN unknown skin.zzz',
      'WARN unknown-tone beta',
      'WARN family interface: want exactly 1, got 2 (interface.x, interface.y)',
      'WARN family skin: want at least 1, got 0',
      'WARN conflict interface.x x interface.y',
      'WARN requires skin.t needs skin.s',
      'WARN primary progression.b is not a declared progression facet',
      'ASK primary_axis: progression.a | progression.b',
    ]);
    assert.deepEqual(formatFindings({ findings: [], impliedPrimary: 'progression.a' }), ['IMPLIED primary_axis=progression.a', 'OK']);
    assert.deepEqual(formatFindings({ findings: [], impliedPrimary: null }), ['OK']);
  });

  it('missingComposition never reports heat (D-17)', () => {
    assert.deepEqual(missingComposition({ facets: [], tone: 'unset', heat: 'unset' }, catalog), ['facets', 'tone']);
    assert.deepEqual(missingComposition({
      facets: ['progression.a', 'progression.b', 'interface.x', 'relationship.none', 'skin.s'], tone: 'alpha', primary_axis: 'unset',
    }, catalog), ['primary_axis']);
    assert.deepEqual(missingComposition({ facets: base, tone: 'alpha', primary_axis: 'unset', heat: 'unset' }, catalog), []);
    assert.deepEqual(missingComposition({ facets: base, tone: 'alpha', primary_axis: 'progression.a' }, catalog), []);
  });
});

// ---- Real content: every complete facet folder (contains MODULE.md) and every tone file ----

const facetsDir = path.join(repoRoot, '_studio', 'facets');
const tonesDir = path.join(repoRoot, '_studio', 'tones');
const read = (abs) => fs.readFileSync(abs, 'utf8');
const relOf = (abs) => path.relative(repoRoot, abs).split(path.sep).join('/');
const hasHeading = (body, h) => body.split('\n').some((l) => l.trimEnd() === h);

function sectionLines(body, heading) {
  const lines = body.split('\n');
  const start = lines.findIndex((l) => l.trimEnd() === heading);
  if (start === -1) return [];
  const out = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (/^#{1,2} /.test(lines[i])) break;
    out.push(lines[i]);
  }
  return out;
}

function seriesNames() {
  try {
    return fs.readdirSync(path.join(repoRoot, 'series'), { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
      .map((e) => e.name);
  } catch {
    return [];
  }
}

function contentFiles() {
  const out = [];
  for (const dir of completeFacetDirs(repoRoot)) {
    for (const name of fs.readdirSync(path.join(facetsDir, dir))) out.push(path.join(facetsDir, dir, name));
  }
  if (fs.existsSync(tonesDir)) {
    for (const name of fs.readdirSync(tonesDir)) if (name.endsWith('.md')) out.push(path.join(tonesDir, name));
  }
  return out;
}

describe('facet and tone content', () => {
  const dirs = completeFacetDirs(repoRoot);
  const registry = loadRegistry(repoRoot);
  const isField = (name) => Object.hasOwn(registry.fields, name) || registry.patterns.some((p) => p.regex.test(name));

  it('every content file lints clean, has an H1 and no Templater syntax', () => {
    for (const abs of contentFiles()) {
      const text = read(abs);
      const rel = relOf(abs);
      assert.deepEqual(lintNote(text, rel, registry), [], rel);
      assert.match(readNote(text).body, /^# \S/m, `${rel}: no H1`);
      assert.ok(!text.includes('<' + '%'), `${rel}: Templater syntax`);
    }
  });

  it('each complete facet folder holds exactly MODULE.md plus the five parts', () => {
    const want = ['MODULE.md', ...FACET_PARTS.map((p) => `${p}.md`)].sort();
    for (const dir of dirs) assert.deepEqual(fs.readdirSync(path.join(facetsDir, dir)).sort(), want, dir);
  });

  it('MODULE frontmatter and body', () => {
    const prefixes = new Map();
    for (const dir of dirs) {
      const text = read(path.join(facetsDir, dir, 'MODULE.md'));
      const { fm, body } = readNote(text);
      assert.equal(fm.type, 'facet', dir);
      assert.equal(fm.facet_id, dir);
      assert.ok(FACET_ID_RE.test(dir), `${dir}: bad facet ID`);
      assert.equal(fm.facet_family, dir === CORE_FACET ? 'core' : dir.split('.')[0], dir);
      assert.ok(!prefixes.has(fm.checklist_prefix), `${dir}: checklist_prefix ${fm.checklist_prefix} also used by ${prefixes.get(fm.checklist_prefix)}`);
      prefixes.set(fm.checklist_prefix, dir);
      for (const key of ['conflicts_with', 'requires']) {
        for (const id of fm[key] ?? []) assert.ok(FACET_ID_RE.test(String(id)), `${dir}: ${key} entry ${id}`);
      }
      assert.ok(hasHeading(body, '## Summary'), `${dir}: ## Summary`);
      assert.ok(hasHeading(body, '## Combines with'), `${dir}: ## Combines with`);
      assert.ok(text.replace(/\n$/, '').split('\n').length <= 70, `${dir}: MODULE.md over 70 lines`);
    }
  });

  it('part frontmatter', () => {
    for (const dir of dirs) {
      for (const part of FACET_PARTS) {
        const { fm } = readNote(read(path.join(facetsDir, dir, `${part}.md`)));
        assert.equal(fm.type, 'facet-part', `${dir}/${part}`);
        assert.equal(fm.facet_id, dir, `${dir}/${part}`);
        assert.equal(fm.facet_part, part, `${dir}/${part}`);
      }
    }
  });

  it('conventions headings', () => {
    for (const dir of dirs) {
      const { body } = readNote(read(path.join(facetsDir, dir, 'conventions.md')));
      const need = ['## Recognizability anchors', '## Touchstones', '## Pitfalls', ...(dir.startsWith('skin.') ? ['## Analogue map'] : [])];
      for (const h of need) assert.ok(hasHeading(body, h), `${dir}/conventions: ${h}`);
    }
  });

  it('checklist IDs', () => {
    const seen = new Set();
    for (const dir of dirs) {
      const prefix = readNote(read(path.join(facetsDir, dir, 'MODULE.md'))).fm.checklist_prefix;
      const { body } = readNote(read(path.join(facetsDir, dir, 'checklist.md')));
      const items = body.split('\n').filter((l) => l.startsWith('- ['));
      items.forEach((line, i) => {
        const m = CHECKLIST_LINE_RE.exec(line);
        assert.ok(m, `${dir}/checklist: bad line: ${line}`);
        const [p, n] = m[1].split('-');
        assert.equal(p, prefix, `${dir}/checklist: ${m[1]} prefix`);
        assert.equal(Number(n), i + 1, `${dir}/checklist: ${m[1]} out of sequence`);
        assert.ok(!seen.has(m[1]), `${dir}/checklist: duplicate ${m[1]}`);
        seen.add(m[1]);
      });
      const min = dir === CORE_FACET || dir.startsWith('progression.') ? 6 : dir === 'relationship.none' ? 1 : 4;
      assert.ok(items.length >= min, `${dir}/checklist: ${items.length} items, want >= ${min}`);
    }
  });

  it('sheet-fields name only registry fields or stat_ names', () => {
    for (const dir of dirs) {
      const { body } = readNote(read(path.join(facetsDir, dir, 'sheet-fields.md')));
      assert.ok(hasHeading(body, '## Fields'), `${dir}/sheet-fields: ## Fields`);
      const noStat = dir === 'progression.cultivation-realms' || dir === 'progression.custom-cultivation';
      for (const line of sectionLines(body, '## Fields')) {
        if (!line.trim().startsWith('|')) continue;
        const first = line.trim().replace(/^\|/, '').split('|')[0];
        for (const [, name] of first.matchAll(/`([^`]+)`/g)) {
          const ok = isField(name) || /^stat_[a-z][a-z0-9_]*$/.test(name) || name === 'stat_<name>';
          assert.ok(ok, `${dir}/sheet-fields: ${name} is not a registry field or stat_ name`);
          if (noStat) assert.ok(!name.startsWith('stat_'), `${dir}/sheet-fields: ${name} (no stat_ fields here)`);
        }
      }
    }
  });

  it('sheet-fields use registry kinds and fields the note type allows', () => {
    const reg = loadRegistry(repoRoot);
    const allows = (type, name) => {
      const t = reg.types[type];
      return [...t.required, ...t.required_full, ...t.optional].includes(name) || t.patterns.some((re) => re.test(name));
    };
    const problems = [];
    for (const dir of dirs) {
      const { body } = readNote(read(path.join(facetsDir, dir, 'sheet-fields.md')));
      for (const line of sectionLines(body, '## Fields')) {
        if (!line.trim().startsWith('|')) continue;
        const [first, kind, use = ''] = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        const noteType = use.startsWith('Technique notes:') ? 'technique' : use.startsWith('Realm notes:') ? 'realm' : 'character';
        for (const [, name] of first.matchAll(/`([^`]+)`/g)) {
          // stat_<name> stands for any declared stat
          const key = name === 'stat_<name>' ? 'stat_example' : name;
          const want = key.startsWith('stat_') ? 'int' : reg.fields[key]?.kind;
          if (kind !== want) problems.push(`${dir}: ${name} Kind is "${kind}", registry says ${want}`);
          if (!allows(noteType, key)) problems.push(`${dir}: ${name} is not allowed on a ${noteType} note`);
        }
      }
    }
    assert.deepEqual(problems, []);
  });

  it('tropes and prompts headings', () => {
    for (const dir of dirs) {
      const tropes = readNote(read(path.join(facetsDir, dir, 'tropes.md'))).body;
      for (const h of ['## Use', '## Subvert', '## Avoid']) assert.ok(hasHeading(tropes, h), `${dir}/tropes: ${h}`);
      const prompts = readNote(read(path.join(facetsDir, dir, 'prompts.md'))).body;
      for (const h of ['## Brainstorm questions', '## Interview questions']) assert.ok(hasHeading(prompts, h), `${dir}/prompts: ${h}`);
    }
  });

  it('tone files: frontmatter and the 12 headings in order', () => {
    if (!fs.existsSync(tonesDir)) return;
    for (const name of fs.readdirSync(tonesDir).filter((n) => n.endsWith('.md'))) {
      const { fm, body } = readNote(read(path.join(tonesDir, name)));
      assert.equal(fm.type, 'tone', name);
      assert.equal(fm.tone_id, name.replace(/\.md$/, ''), name);
      assert.ok(Array.isArray(fm.touchstones) ? fm.touchstones.length > 0 : Boolean(fm.touchstones), `${name}: touchstones`);
      const h2 = body.split('\n').filter((l) => l.startsWith('## ')).map((l) => l.slice(3).trim());
      assert.deepEqual(h2, TONE_HEADINGS, name);
    }
  });

  it('no series content in facets or tones', () => {
    const names = seriesNames();
    for (const abs of contentFiles()) {
      const text = read(abs);
      for (const n of names) {
        const re = new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        assert.ok(!re.test(text), `${relOf(abs)} mentions series "${n}"`);
      }
    }
  });
});

const V1_FACETS = [
  ['_core-progression', 'CP'], ['progression.cultivation-realms', 'CR'], ['progression.custom-cultivation', 'CC'],
  ['progression.levels-classes', 'LC'], ['progression.dungeon-core', 'DC'], ['progression.tower-climb', 'TC'],
  ['progression.crafting', 'CF'], ['interface.system-ui', 'SU'], ['interface.none', 'IN'], ['relationship.none', 'RN'],
  ['relationship.harem', 'HM'], ['relationship.gacha-roster', 'GR'], ['skin.xianxia', 'SX'], ['skin.western-fantasy', 'SW'],
  ['skin.sci-fi', 'SS'], ['skin.modern', 'SM'], ['skin.eldritch', 'SE'],
];
const V1_TONES = ['chuunibyou', 'cinematic'];
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Accepts [[target|alias]] and the table-escaped [[target\|alias]].
const hasLink = (text, target) => new RegExp(`\\[\\[${escRe(target)}\\\\?\\|`).test(text);

describe('phase 3 completeness', () => {
  const studio = read(path.join(repoRoot, '_studio', 'STUDIO.md'));
  const facetsSection = sectionLines(studio, '## Facets').join('\n');
  const tonesSection = sectionLines(studio, '## Tones').join('\n');
  const catalog = loadFacets(repoRoot);
  const tones = loadTones(repoRoot);
  const run = (facets, tone = 'cinematic') => checkComposition({ facets, primaryAxis: 'unset', tone }, catalog, tones);

  it('every v1 facet folder is complete (superset check, D-04/D-11)', () => {
    const complete = completeFacetDirs(repoRoot);
    for (const [id] of V1_FACETS) assert.ok(complete.includes(id), id);
  });

  it('both v1 tones exist (superset check, D-10/D-11)', () => {
    const toneIds = [...loadTones(repoRoot).keys()];
    for (const id of ['chuunibyou', 'cinematic']) assert.ok(toneIds.includes(id), id);
  });

  it('every tone and facet on disk has its STUDIO.md row', () => {
    for (const id of loadTones(repoRoot).keys()) assert.ok(hasLink(tonesSection, `_studio/tones/${id}`), `Tones row for ${id}`);
    for (const id of completeFacetDirs(repoRoot)) {
      assert.ok(hasLink(facetsSection, `_studio/facets/${id}/MODULE`), `Facets MODULE link for ${id}`);
      assert.ok(hasLink(facetsSection, `_studio/facets/${id}/checklist`), `Facets checklist link for ${id}`);
    }
  });

  it('STUDIO.md links every v1 facet module and checklist and both tones', () => {
    for (const [id] of V1_FACETS) {
      assert.ok(hasLink(studio, `_studio/facets/${id}/MODULE`), `${id} MODULE`);
      assert.ok(hasLink(studio, `_studio/facets/${id}/checklist`), `${id} checklist`);
    }
    for (const id of V1_TONES) assert.ok(hasLink(studio, `_studio/tones/${id}`), id);
    assert.ok(studio.includes('/pfs:promote --direct set composition'));
  });

  it('conflicts_with and requires name existing facets; conflicts are symmetric', () => {
    for (const f of catalog.values()) {
      for (const c of f.conflicts) {
        assert.ok(catalog.has(c), `${f.id} conflicts_with unknown ${c}`);
        assert.ok(catalog.get(c).conflicts.includes(f.id), `${c} does not list ${f.id} back`);
      }
      for (const r of f.requires) assert.ok(catalog.has(r), `${f.id} requires unknown ${r}`);
    }
  });

  it('checklist IDs are unique across checklists and prefixes match the facet table', () => {
    for (const [id, prefix] of V1_FACETS) assert.equal(catalog.get(id).prefix, prefix, id);
    const seen = new Set();
    for (const id of completeFacetDirs(repoRoot)) {
      const { body } = readNote(read(path.join(facetsDir, id, 'checklist.md')));
      for (const line of body.split('\n')) {
        const m = CHECKLIST_LINE_RE.exec(line);
        if (!m) continue;
        assert.ok(!seen.has(m[1]), `duplicate checklist ID ${m[1]}`);
        seen.add(m[1]);
      }
    }
  });

  it('studio checklist prefixes are disjoint from facet prefixes', () => {
    const facetPrefixes = new Map();
    const facetIds = new Map();
    for (const id of completeFacetDirs(repoRoot)) {
      facetPrefixes.set(readNote(read(path.join(facetsDir, id, 'MODULE.md'))).fm.checklist_prefix, id);
      for (const line of readNote(read(path.join(facetsDir, id, 'checklist.md'))).body.split('\n')) {
        const m = CHECKLIST_LINE_RE.exec(line);
        if (m) facetIds.set(m[1], id);
      }
    }
    const studioDir = path.join(repoRoot, '_studio', 'checklists');
    const names = fs.readdirSync(studioDir).filter((n) => n.endsWith('.md'));
    assert.ok(names.length >= 2);
    for (const name of names) {
      const { fm, body } = readNote(read(path.join(studioDir, name)));
      const prefix = fm.checklist_prefix;
      assert.ok(prefix, `${name}: no checklist_prefix`);
      assert.ok(!facetPrefixes.has(prefix), `${name}: prefix ${prefix} also used by facet ${facetPrefixes.get(prefix)}`);
      for (const line of body.split('\n')) {
        const m = CHECKLIST_LINE_RE.exec(line);
        if (!m) continue;
        assert.ok(m[1].startsWith(`${prefix}-`), `${name}: ${m[1]} does not start with ${prefix}-`);
        assert.ok(!facetIds.has(m[1]), `${name}: ${m[1]} also in facet ${facetIds.get(m[1])}`);
      }
    }
  });

  it('D-18: levels-classes + system-ui + harem + gacha-roster + modern, cinematic: no warnings', () => {
    const { findings, impliedPrimary } = run(['progression.levels-classes', 'interface.system-ui', 'relationship.harem', 'relationship.gacha-roster', 'skin.modern']);
    assert.deepEqual(findings, []);
    assert.equal(impliedPrimary, 'progression.levels-classes');
  });

  it('relationship.none + relationship.harem: exactly one conflict', () => {
    const { findings } = run(['progression.levels-classes', 'interface.system-ui', 'relationship.none', 'relationship.harem', 'skin.modern']);
    const conflicts = findings.filter((f) => f.kind === 'conflict');
    assert.equal(conflicts.length, 1);
    assert.deepEqual([conflicts[0].a, conflicts[0].b].sort(), ['relationship.harem', 'relationship.none']);
  });

  it('relationship.none + relationship.gacha-roster: no warnings (author decision 2026-12-12)', () => {
    const { findings } = run(['progression.levels-classes', 'interface.system-ui', 'relationship.none', 'relationship.gacha-roster', 'skin.modern']);
    assert.deepEqual(findings, []);
  });

  it('gacha-roster conflicts with nothing; relationship.none conflicts only with harem', () => {
    assert.deepEqual(catalog.get('relationship.gacha-roster').conflicts, []);
    assert.deepEqual(catalog.get('relationship.none').conflicts, ['relationship.harem']);
  });

  it('D-19: custom-cultivation + none + none + xianxia, chuunibyou: clean, implied primary', () => {
    const { findings, impliedPrimary } = run(['progression.custom-cultivation', 'interface.none', 'relationship.none', 'skin.xianxia'], 'chuunibyou');
    assert.deepEqual(findings, []);
    assert.equal(impliedPrimary, 'progression.custom-cultivation');
  });

  it('two progression facets without primary_axis: ask-primary with both', () => {
    const { findings } = run(['progression.cultivation-realms', 'progression.levels-classes', 'interface.system-ui', 'relationship.none', 'skin.xianxia']);
    const ask = findings.find((f) => f.kind === 'ask-primary');
    assert.ok(ask, 'ask-primary finding');
    for (const id of ['progression.cultivation-realms', 'progression.levels-classes']) assert.ok(ask.options.includes(id), id);
  });

  it('cultivation-realms + custom-cultivation conflict', () => {
    const { findings } = run(['progression.cultivation-realms', 'progression.custom-cultivation', 'interface.none', 'relationship.none', 'skin.xianxia'], 'chuunibyou');
    assert.ok(findings.some((f) => f.kind === 'conflict'), 'conflict finding');
  });

  it('tone touchstones and snark placement', () => {
    const chu = readNote(read(path.join(tonesDir, 'chuunibyou.md'))).body;
    const cin = readNote(read(path.join(tonesDir, 'cinematic.md'))).body;
    for (const s of ['Reverend Insanity', 'The Eminence in Shadow', 'Code Geass']) assert.ok(chu.includes(s), s);
    assert.match(sectionLines(chu, '## Moves to avoid').join('\n'), /snark/i);
    for (const s of ['Dungeon Crawler Carl', 'He Who Fights With Monsters', 'Primal Hunter']) assert.ok(cin.includes(s), s);
    assert.match(sectionLines(cin, '## Humor rules').join('\n'), /snark/i);
  });
});

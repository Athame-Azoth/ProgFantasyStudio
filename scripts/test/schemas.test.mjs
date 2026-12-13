import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { extractBlock, loadRegistry, KINDS, OBSIDIAN_TYPE } from '../lib/schemas.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const schemaDir = path.join(repoRoot, '_studio', 'schemas');
const FENCE = '```';

function frontmatter(text) {
  const src = text.replace(/\r\n/g, '\n');
  if (!src.startsWith('---\n')) return null;
  const end = src.indexOf('\n---', 4);
  if (end < 0) return null;
  return parse(src.slice(4, end)) ?? {};
}

function countBlocks(text, tag) {
  const re = new RegExp('^' + FENCE + 'yaml[ \\t]+' + tag + '[ \\t]*$', 'gm');
  return (text.replace(/\r\n/g, '\n').match(re) || []).length;
}

function tmpVault(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pfs-'));
  for (const [rel, content] of Object.entries(files)) {
    const p = path.join(dir, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content);
  }
  return dir;
}

describe('extractBlock', () => {
  it('returns the inner text of a matching block', () => {
    assert.equal(extractBlock('a\n' + FENCE + 'yaml pfs-schema\ntype: x\n' + FENCE + '\n', 'pfs-schema'), 'type: x');
  });
  it('normalizes CRLF input to LF', () => {
    const text = 'a\r\n' + FENCE + 'yaml pfs-schema\r\ntype: x\r\nversion: 1\r\n' + FENCE + '\r\n';
    assert.equal(extractBlock(text, 'pfs-schema'), 'type: x\nversion: 1');
  });
  it('returns null when only a different tag exists', () => {
    const text = 'a\n' + FENCE + 'yaml pfs-example\ntype: x\n' + FENCE + '\n';
    assert.equal(extractBlock(text, 'pfs-schema'), null);
  });
  it('returns the first matching block', () => {
    const text = FENCE + 'yaml t\none: 1\n' + FENCE + '\n\n' + FENCE + 'yaml t\ntwo: 2\n' + FENCE + '\n';
    assert.equal(extractBlock(text, 't'), 'one: 1');
  });
});

describe('loadRegistry fixtures', () => {
  it('exports KINDS and OBSIDIAN_TYPE covering every kind', () => {
    for (const k of KINDS) assert.ok(OBSIDIAN_TYPE[k], `no Obsidian type for ${k}`);
  });
  it('throws when the registry is missing', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pfs-'));
    assert.throws(() => loadRegistry(dir), (e) => e instanceof Error && e.message.startsWith('schema registry not found'));
  });
  const fieldsDoc = [
    '# Fields', '',
    FENCE + 'yaml pfs-fields',
    'version: 1',
    'fields:',
    '  type: { kind: text, enum: [demo], desc: "t" }',
    '  status: { kind: text, enum: [draft], desc: "s" }',
    '  schema_version: { kind: int, desc: "v" }',
    'patterns:',
    '  "stat_[a-z][a-z0-9_]*": { kind: int, desc: "stat" }',
    FENCE, '',
  ].join('\n');
  it('loads a healthy fixture with no errors and compiles patterns', () => {
    const dir = tmpVault({
      '_studio/schemas/_fields.md': fieldsDoc,
      '_studio/schemas/demo.md': [
        '# Demo', FENCE + 'yaml pfs-schema', 'type: demo', 'version: 1',
        'required: [type, status, schema_version]', 'patterns: ["stat_[a-z][a-z0-9_]*"]', FENCE, '',
      ].join('\n'),
    });
    const r = loadRegistry(dir);
    assert.deepEqual(r.errors, []);
    assert.equal(r.fields.schema_version.kind, 'int');
    assert.ok(r.patterns[0].regex.test('stat_str'));
    assert.ok(!r.patterns[0].regex.test('xstat_str'));
    assert.equal(r.types.demo.file, '_studio/schemas/demo.md');
    assert.deepEqual(r.types.demo.required_full, []);
    assert.deepEqual(r.types.demo.optional, []);
    assert.ok(r.types.demo.patterns[0].test('stat_agi'));
  });
  function statusesDoc(line) {
    return [
      '# Demo', FENCE + 'yaml pfs-schema', 'type: demo', 'version: 1',
      'required: [type, status, schema_version]', ...(line ? [line] : []), FENCE, '',
    ].join('\n');
  }
  it('parses a per-type statuses list', () => {
    const dir = tmpVault({ '_studio/schemas/_fields.md': fieldsDoc, '_studio/schemas/demo.md': statusesDoc('statuses: [draft]') });
    const r = loadRegistry(dir);
    assert.deepEqual(r.errors, []);
    assert.deepEqual(r.types.demo.statuses, ['draft']);
  });
  it('defaults statuses to an empty list (full ladder)', () => {
    const dir = tmpVault({ '_studio/schemas/_fields.md': fieldsDoc, '_studio/schemas/demo.md': statusesDoc(null) });
    const r = loadRegistry(dir);
    assert.deepEqual(r.errors, []);
    assert.deepEqual(r.types.demo.statuses, []);
  });
  it('reports statuses entries outside the status enum', () => {
    const dir = tmpVault({ '_studio/schemas/_fields.md': fieldsDoc, '_studio/schemas/demo.md': statusesDoc('statuses: [draft, final]') });
    const r = loadRegistry(dir);
    assert.ok(r.errors.some((e) => e.includes('final') && e.includes('statuses')), JSON.stringify(r.errors));
  });
  it('reports a type that lists an unregistered field', () => {
    const dir = tmpVault({
      '_studio/schemas/_fields.md': fieldsDoc,
      '_studio/schemas/demo.md': [
        FENCE + 'yaml pfs-schema', 'type: demo', 'version: 1',
        'required: [type, status, schema_version, qi_density]', FENCE, '',
      ].join('\n'),
    });
    const r = loadRegistry(dir);
    assert.ok(r.errors.length >= 1);
    assert.ok(r.errors.some((e) => e.includes('qi_density')));
  });
  it('reports duplicate types, bad kinds and missing universal keys', () => {
    const badFields = fieldsDoc.replace('schema_version: { kind: int', 'schema_version: { kind: number');
    const block = [FENCE + 'yaml pfs-schema', 'type: demo', 'version: 1', 'required: [type, status]', FENCE, ''].join('\n');
    const dir = tmpVault({
      '_studio/schemas/_fields.md': badFields,
      '_studio/schemas/a.md': block,
      '_studio/schemas/b.md': block,
    });
    const r = loadRegistry(dir);
    assert.ok(r.errors.some((e) => e.includes('schema_version') && e.includes('kind')));
    assert.ok(r.errors.some((e) => e.includes('already declared')));
    assert.ok(r.errors.some((e) => e.includes('required lacks schema_version')));
  });
});

describe('real registry per-doc', () => {
  it('loads with no errors', () => {
    assert.deepEqual(loadRegistry(repoRoot).errors, []);
  });
  it('every loaded type is well-formed and has a valid example', () => {
    const r = loadRegistry(repoRoot);
    assert.ok(Object.keys(r.types).length >= 1, 'no type docs loaded');
    for (const [name, t] of Object.entries(r.types)) {
      for (const u of ['type', 'status', 'schema_version']) assert.ok(t.required.includes(u), `${name} lacks ${u}`);
      for (const k of [...t.required, ...t.required_full]) assert.ok(!k.startsWith('stat_'), `${name} requires ${k}`);
      const text = fs.readFileSync(path.join(repoRoot, t.file), 'utf8');
      assert.equal(countBlocks(text, 'pfs-example'), 1, `${t.file} must have exactly one pfs-example block`);
      const ex = parse(extractBlock(text, 'pfs-example'));
      assert.equal(ex.type, name, `${t.file} example type`);
      const fm = frontmatter(text);
      assert.ok(fm, `${t.file} has no frontmatter`);
      assert.equal(fm.schema_for, name, `${t.file} schema_for`);
      assert.equal(fm.type, 'schema');
    }
  });
});

describe('real registry complete', () => {
  const ALL = ['world', 'faction', 'system', 'realm', 'technique', 'character', 'snapshot',
    'heroine', 'decision', 'session', 'outline', 'schema', 'parking', 'state', 'facet', 'facet-part', 'tone',
    'location', 'item', 'glossary', 'gate-checklist', 'query', 'premise'];
  it('loads all 23 types', () => {
    const r = loadRegistry(repoRoot);
    assert.deepEqual(Object.keys(r.types).sort(), [...ALL].sort());
  });
  it('type enum equals the loaded type set', () => {
    const r = loadRegistry(repoRoot);
    assert.deepEqual([...r.fields.type.enum].sort(), Object.keys(r.types).sort());
  });
  it('status enum is the canon ladder', () => {
    const r = loadRegistry(repoRoot);
    assert.deepEqual(r.fields.status.enum, ['idea', 'draft', 'proposed', 'canon', 'rejected', 'superseded']);
  });
  it('ordering and numeric fields are int', () => {
    const r = loadRegistry(repoRoot);
    for (const f of ['realm_tier', 'realm_stage', 'grade_tier', 't_year', 't_day', 't_sort', 'book', 'chapter',
      'story_sort', 'schema_version', 'system_version', 'level', 'power_rating']) {
      assert.equal(r.fields[f]?.kind, 'int', `${f} must be int`);
    }
  });
  it('character and snapshot require their ordering keys', () => {
    const r = loadRegistry(repoRoot);
    for (const k of ['realm_tier', 't_sort']) assert.ok(r.types.character.required.includes(k), `character lacks ${k}`);
    for (const k of ['track', 't_sort', 'story_sort']) assert.ok(r.types.snapshot.required.includes(k), `snapshot lacks ${k}`);
  });
  it('every schema doc except _fields and filenames has one example block', () => {
    const docs = fs.readdirSync(schemaDir).filter((f) => f.endsWith('.md') && f !== '_fields.md' && f !== 'filenames.md');
    assert.equal(docs.length, 23);
    for (const f of docs) {
      const text = fs.readFileSync(path.join(schemaDir, f), 'utf8');
      assert.equal(countBlocks(text, 'pfs-example'), 1, f);
    }
  });
  it('phase 3 facet and tone fields', () => {
    const r = loadRegistry(repoRoot);
    assert.deepEqual(r.errors, []);
    assert.equal(Object.keys(r.types).length, 23);
    for (const t of ['facet', 'facet-part', 'tone']) assert.ok(r.types[t], `no ${t} type`);
    assert.deepEqual([...r.fields.type.enum].sort(), Object.keys(r.types).sort());
    assert.equal(r.fields.facet_id?.format, '^(_core-progression|(progression|interface|relationship|skin)\\.[a-z0-9-]+)$');
    assert.deepEqual(r.fields.facet_family?.enum, ['core', 'progression', 'interface', 'relationship', 'skin']);
    assert.deepEqual(r.fields.facet_part?.enum, ['conventions', 'checklist', 'sheet-fields', 'tropes', 'prompts']);
    assert.equal(r.fields.checklist_prefix?.format, '^[A-Z]{2,3}$');
    for (const f of ['conflicts_with', 'requires', 'touchstones']) assert.equal(r.fields[f]?.kind, 'list', f);
    assert.equal(r.fields.tone_id?.format, '^[a-z0-9][a-z0-9-]*$');
    for (const t of ['facet', 'facet-part', 'tone']) assert.deepEqual(r.types[t]?.statuses, ['draft', 'canon'], t);
    const docs = fs.readdirSync(schemaDir).filter((f) => f.endsWith('.md') && f !== '_fields.md' && f !== 'filenames.md');
    assert.equal(docs.length, 23);
  });
});

describe('phase 2 registry', () => {
  const r = loadRegistry(repoRoot);
  it('loads 23 types with no errors', () => {
    assert.deepEqual(r.errors, []);
    assert.equal(Object.keys(r.types).length, 23);
    assert.ok(r.types.parking && r.types.state);
  });
  it('type enum equals the loaded type set', () => {
    assert.deepEqual([...r.fields.type.enum].sort(), Object.keys(r.types).sort());
  });
  it('registers the canon pipeline and state fields', () => {
    assert.equal(r.fields.needs_review?.kind, 'bool');
    assert.equal(r.fields.review_reason?.kind, 'links');
    assert.deepEqual(r.fields.idea_kind?.enum, ['plot', 'heroine', 'world', 'system', 'character', 'other']);
    assert.equal(r.fields.created?.kind, 'date');
    assert.equal(r.fields.last_decision?.format, '^(D-\\d{4})?$');
    for (let i = 1; i <= 6; i++) {
      assert.deepEqual(r.fields['gate_g' + i]?.enum, ['not-started', 'in-progress', 'passed', 'overridden'], 'gate_g' + i);
    }
    assert.deepEqual(r.fields.phase?.enum, ['premise', 'world', 'system', 'cast', 'protagonist', 'outline', 'drafting']);
  });
  it('parking and state restrict their statuses', () => {
    assert.deepEqual(r.types.parking?.statuses, ['idea', 'rejected', 'superseded']);
    assert.deepEqual(r.types.state?.statuses, ['canon']);
  });
  it('state fields are all flat kinds', () => {
    const flat = ['text', 'int', 'bool', 'date', 'list', 'links', 'link', 'aliases', 'tags'];
    const t = r.types.state;
    assert.ok(t, 'no state type');
    for (const k of [...t.required, ...t.optional]) assert.ok(flat.includes(r.fields[k]?.kind), k);
  });
  it('has 23 schema docs besides _fields and filenames', () => {
    const docs = fs.readdirSync(schemaDir).filter((f) => f.endsWith('.md') && f !== '_fields.md' && f !== 'filenames.md');
    assert.equal(docs.length, 23);
  });
});

describe('review fields and statuses', () => {
  const r = loadRegistry(repoRoot);
  const CONTENT = ['world', 'faction', 'system', 'realm', 'technique', 'character', 'snapshot', 'heroine', 'outline', 'parking', 'location', 'item', 'glossary', 'premise'];
  it('every content type accepts needs_review and review_reason', () => {
    for (const t of CONTENT) {
      assert.ok(r.types[t].optional.includes('needs_review'), `${t} lacks needs_review`);
      assert.ok(r.types[t].optional.includes('review_reason'), `${t} lacks review_reason`);
    }
  });
  it('session, decision, schema and state do not take needs_review', () => {
    for (const t of ['session', 'decision', 'schema', 'state']) {
      assert.ok(!r.types[t].optional.includes('needs_review'), `${t} has needs_review`);
    }
  });
  it('session and decision restrict their statuses', () => {
    assert.deepEqual(r.types.session.statuses, ['draft']);
    assert.deepEqual(r.types.decision.statuses, ['canon', 'rejected', 'superseded', 'idea']);
  });
  it('every statuses entry is on the canon ladder', () => {
    for (const [name, t] of Object.entries(r.types)) {
      for (const s of t.statuses) assert.ok(r.fields.status.enum.includes(s), `${name}: ${s}`);
    }
  });
  it('edited types keep version 1', () => {
    for (const t of [...CONTENT, 'session', 'decision']) assert.equal(r.types[t].version, 1, t);
  });
});

describe('phase 4 registry', () => {
  const r = loadRegistry(repoRoot);
  it('loads 23 types with no errors', () => {
    assert.deepEqual(r.errors, []);
    assert.equal(Object.keys(r.types).length, 23);
    for (const t of ['location', 'item', 'glossary', 'gate-checklist']) assert.ok(r.types[t], `no ${t} type`);
  });
  it('registers the phase 4 fields with flat kinds', () => {
    assert.equal(r.fields.covers?.kind, 'list');
    assert.equal(r.fields.gate_waived?.kind, 'list');
    assert.equal(r.fields.location_kind?.kind, 'text');
    assert.equal(r.fields.item_kind?.kind, 'text');
    assert.equal(r.fields.parent_location?.kind, 'link');
  });
  it('new types require their kind keys', () => {
    assert.ok(r.types.location.required.includes('location_kind'));
    assert.ok(r.types.item.required.includes('item_kind'));
    assert.ok(r.types['gate-checklist'].required.includes('checklist_prefix'));
    assert.deepEqual(r.types['gate-checklist'].statuses, ['draft', 'canon']);
  });
  it('new types are version 1', () => {
    for (const t of ['location', 'item', 'glossary', 'gate-checklist']) assert.equal(r.types[t].version, 1, t);
  });
  it('canon content types accept covers', () => {
    for (const t of ['world', 'faction', 'system', 'realm', 'technique', 'character', 'location', 'item', 'glossary', 'premise']) {
      assert.ok(r.types[t]?.optional.includes('covers'), `${t} lacks covers`);
    }
  });
  it('state accepts gate_waived', () => {
    assert.ok(r.types.state.optional.includes('gate_waived'));
  });
});

describe('phase 5 registry', () => {
  const r = loadRegistry(repoRoot);
  it('loads 23 types with no errors', () => {
    assert.deepEqual(r.errors, []);
    assert.equal(Object.keys(r.types).length, 23);
    assert.ok(r.types.query, 'no query type');
  });
  it('registers the facet sheet-fields with flat kinds', () => {
    for (const f of ['spirit_root', 'profession_rank', 'digestion', 'element', 'corruption']) {
      assert.equal(r.fields[f]?.kind, 'text', f);
    }
    for (const f of ['floor', 'open_questions', 'query_year', 'query_day', 'query_realm_tier']) {
      assert.equal(r.fields[f]?.kind, 'int', f);
    }
    assert.deepEqual(r.fields.query_track?.enum, ['canon', 'planned']);
  });
  it('query type is draft-only with its required keys', () => {
    assert.deepEqual(r.types.query.statuses, ['draft']);
    assert.deepEqual(r.types.query.required, ['type', 'status', 'schema_version', 'series']);
    assert.equal(r.types.query.version, 1);
  });
  it('state accepts open_questions and session accepts characters', () => {
    assert.ok(r.types.state.optional.includes('open_questions'));
    assert.ok(r.types.session.optional.includes('characters'));
  });
  it('character and snapshot accept every facet sheet-field', () => {
    const KEYS = ['bond_stage', 'bond_stage_rank', 'spirit_root', 'profession_rank', 'digestion', 'floor',
      'element', 'corruption', 'grade', 'grade_tier'];
    for (const t of ['character', 'snapshot']) {
      for (const k of KEYS) assert.ok(r.types[t].optional.includes(k), `${t} lacks ${k}`);
    }
  });
});

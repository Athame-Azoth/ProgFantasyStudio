import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractBlock, loadRegistry } from '../lib/schemas.mjs';
import { splitFrontmatter, inScope, checkFilename, lintNote, EXCLUDED_BASENAMES, DECISION_OUTCOME_STATUS } from '../lib/frontmatter.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const registry = loadRegistry(repoRoot);
const REL = 'series/demo/cast/Mo Chen/Mo Chen.md';
const TPL = '<' + '%';

// A valid character stat line. Inline fixture, never a vault file.
const LINE_FIELDS = [
  'type: character',
  'status: draft',
  'schema_version: 1',
  'series: demo',
  'role: minor',
  'sheet_detail: line',
  'realm: "Qi Condensation"',
  'realm_tier: 1',
  't_year: 3',
  't_day: 120',
  't_sort: 3120',
];

function note(lines, body = '# Mo Chen\n\nA minor disciple.\n') {
  return '---\n' + lines.join('\n') + '\n---\n' + body;
}

function withField(key, value) {
  const lines = LINE_FIELDS.filter((l) => !l.startsWith(key + ':'));
  lines.push(`${key}: ${value}`);
  return note(lines);
}

function has(findings, ...needles) {
  return findings.some((f) => needles.every((n) => f.includes(n)));
}

describe('splitFrontmatter', () => {
  it('splits yaml and body', () => {
    const r = splitFrontmatter('---\na: 1\n---\n# Body\n');
    assert.equal(r.yaml.trim(), 'a: 1');
    assert.equal(r.body, '# Body\n');
  });
  it('reports a missing fence', () => {
    assert.ok(splitFrontmatter('# no fm\n').error);
  });
  it('reports an unclosed fence', () => {
    assert.match(splitFrontmatter('---\na: 1\n# Body\n').error, /unclosed/);
  });
  it('does not treat ---- inside yaml as the closing fence', () => {
    const r = splitFrontmatter('---\na: 1\n---\n');
    assert.equal(r.body, '');
  });
});

describe('inScope', () => {
  const cases = {
    'series/demo/cast/Mo/Mo.md': true,
    '_studio/schemas/character.md': true,
    '_author/profile.md': true,
    '_studio/templates/character.md': false,
    'series/demo/CLAUDE.md': false,
    'series/demo/STATE.md': true,
    'series/ACTIVE.md': false,
    'series/demo/parking/PARKING.md': false,
    'series/demo/parking/tournament-arc.md': true,
    'series/demo/DASHBOARD.md': false,
    'series/SERIES-INDEX.md': false,
    'scripts/x.md': false,
    '.planning/STATE.md': false,
    'series/demo/map.canvas': false,
  };
  for (const [rel, want] of Object.entries(cases)) {
    it(`${rel} -> ${want}`, () => assert.equal(inScope(rel), want));
  }
  it('excludes the fixed basenames', () => {
    for (const b of ['CLAUDE.md', 'README.md', 'STUDIO.md', 'AUTHOR.md', 'SERIES-INDEX.md', 'DASHBOARD.md', 'ACTIVE.md', 'PARKING.md']) {
      assert.ok(EXCLUDED_BASENAMES.has(b));
    }
    assert.ok(!EXCLUDED_BASENAMES.has('STATE.md'));
  });
});

describe('checkFilename', () => {
  it('accepts a romanized name with spaces', () => {
    assert.deepEqual(checkFilename('series/demo/cast/Fang Yuan/Fang Yuan.md'), []);
  });
  it('accepts _fields.md', () => {
    assert.deepEqual(checkFilename('_studio/schemas/_fields.md'), []);
  });
  it('flags non-ASCII names and points at display_name', () => {
    const f = checkFilename('series/demo/cast/方源.md');
    assert.ok(f.length >= 1);
    assert.ok(has(f, 'display_name'));
  });
  it('flags Windows reserved names', () => {
    assert.ok(has(checkFilename('series/demo/con.md'), 'reserved'));
  });
  it('flags trailing dots and spaces', () => {
    assert.ok(checkFilename('series/demo/Mo./x.md').length >= 1);
    assert.ok(checkFilename('series/demo/Mo /x.md').length >= 1);
  });
  it('flags very long paths', () => {
    assert.ok(has(checkFilename('series/' + 'a'.repeat(200) + '.md'), '200'));
  });
});

describe('lintNote', () => {
  it('registry loads cleanly', () => assert.deepEqual(registry.errors, []));

  it('accepts a valid character line sheet', () => {
    assert.deepEqual(lintNote(note(LINE_FIELDS), REL, registry), []);
  });

  it('flags a string tier', () => {
    const f = lintNote(withField('realm_tier', '"3"'), REL, registry);
    assert.ok(has(f, 'realm_tier', 'integer'), f.join('\n'));
  });

  it('flags a wrong t_sort', () => {
    const f = lintNote(withField('t_sort', '3100'), REL, registry);
    assert.ok(has(f, 't_sort', '3120'), f.join('\n'));
  });

  it('flags t_day out of range', () => {
    const lines = LINE_FIELDS.filter((l) => !/^t_(day|sort):/.test(l));
    lines.push('t_day: 1200', 't_sort: 4200');
    const f = lintNote(note(lines), REL, registry);
    assert.ok(has(f, 't_day'), f.join('\n'));
  });

  it('flags a wrong story_sort on an outline-like key set', () => {
    // story_sort is checked wherever book/chapter/story_sort are all integers.
    const lines = ['type: snapshot', 'status: draft', 'schema_version: 1', 'book: 2', 'chapter: 14', 'story_sort: 2010'];
    const f = lintNote(note(lines), 'series/demo/cast/Mo/snapshots/Mo at b2c14.md', registry);
    assert.ok(has(f, 'story_sort', '2014'), f.join('\n'));
  });

  it('flags an unquoted wikilink', () => {
    const f = lintNote(withField('faction', '[[Azure Sect]]'), REL, registry);
    assert.ok(has(f, 'faction', 'unquoted wikilink'), f.join('\n'));
  });

  it('flags an unknown key', () => {
    const f = lintNote(withField('qi_density', '5'), REL, registry);
    assert.ok(has(f, 'qi_density', 'not part of the character schema'), f.join('\n'));
  });

  it('notes when an unknown key is a registered field of another type', () => {
    const f = lintNote(withField('decision_id', '"D-0001"'), REL, registry);
    assert.ok(has(f, 'decision_id', 'registered field'), f.join('\n'));
  });

  it('flags a status outside the canon ladder', () => {
    const f = lintNote(withField('status', 'final'), REL, registry);
    assert.ok(has(f, '`status: final` is not one of', 'canon'), f.join('\n'));
  });

  it('flags a role enum violation', () => {
    const f = lintNote(withField('role', 'hero'), REL, registry);
    assert.ok(has(f, '`role: hero` is not one of'), f.join('\n'));
  });

  it('flags an unknown type', () => {
    const f = lintNote(withField('type', 'foo'), REL, registry);
    assert.ok(has(f, '`type: foo` is not a known note type'), f.join('\n'));
  });

  it('flags a schema_version mismatch', () => {
    const f = lintNote(withField('schema_version', '7'), REL, registry);
    assert.ok(has(f, 'schema_version', 'version 1'), f.join('\n'));
  });

  it('flags missing universal keys', () => {
    const f = lintNote(note(LINE_FIELDS.filter((l) => !l.startsWith('status:'))), REL, registry);
    assert.ok(has(f, 'missing required key `status`'), f.join('\n'));
  });

  it('flags an empty required key', () => {
    const f = lintNote(withField('realm', '""'), REL, registry);
    assert.ok(has(f, 'required key `realm` is empty'), f.join('\n'));
  });

  it('flags CRLF line endings', () => {
    const f = lintNote(note(LINE_FIELDS).replace(/\n/g, '\r\n'), REL, registry);
    assert.ok(has(f, 'CRLF'), f.join('\n'));
  });

  it('flags a BOM', () => {
    const f = lintNote('﻿' + note(LINE_FIELDS), REL, registry);
    assert.ok(has(f, 'byte-order mark'), f.join('\n'));
  });

  it('flags duplicate keys', () => {
    const f = lintNote(note([...LINE_FIELDS, 'realm_tier: 2']), REL, registry);
    assert.ok(has(f, 'DUPLICATE_KEY'), f.join('\n'));
  });

  it('flags an unquoted colon value', () => {
    const f = lintNote(note([...LINE_FIELDS, 't_label: Year 3: Frost']), REL, registry);
    assert.ok(has(f, 'YAML error'), f.join('\n'));
  });

  it('flags a missing fence', () => {
    const f = lintNote('# Mo Chen\n', REL, registry);
    assert.ok(has(f, 'no frontmatter'), f.join('\n'));
  });

  it('flags an unclosed fence', () => {
    const f = lintNote('---\ntype: character\n# Mo\n', REL, registry);
    assert.ok(has(f, 'unclosed frontmatter fence'), f.join('\n'));
  });

  it('flags frontmatter that is not a mapping', () => {
    const f = lintNote('---\n- a\n- b\n---\n# x\n', REL, registry);
    assert.ok(has(f, 'not a key/value mapping'), f.join('\n'));
  });

  it('flags non-snake_case keys and singular Obsidian keys', () => {
    const f = lintNote(note([...LINE_FIELDS, 'RealmName: x', 'tag: a']), REL, registry);
    assert.ok(has(f, '`RealmName` is not lowercase snake_case'), f.join('\n'));
    assert.ok(has(f, '`tag` is the old singular form', '`tags`'), f.join('\n'));
  });

  it('flags an empty body', () => {
    const f = lintNote(note(LINE_FIELDS, '\n  \n'), REL, registry);
    assert.ok(has(f, 'body is empty'), f.join('\n'));
  });

  it('flags Templater syntax outside _studio/templates', () => {
    const f = lintNote(note(LINE_FIELDS, `# Mo\n\n${TPL} tp.file.title %>\n`), REL, registry);
    assert.ok(has(f, 'Templater'), f.join('\n'));
  });

  it('requires required_full keys on a full sheet', () => {
    const lines = LINE_FIELDS.filter((l) => !l.startsWith('sheet_detail:'));
    lines.push('sheet_detail: full', 'display_name: "Mo Chen"', 'faction: "[[Azure Sect]]"', 'progression_model: cultivation-realms');
    const f = lintNote(note(lines), REL, registry);
    assert.ok(has(f, 'missing required key `species`'), f.join('\n'));
  });

  it('accepts an integer stat_* key and flags a string one', () => {
    assert.deepEqual(lintNote(withField('stat_str', '12'), REL, registry), []);
    const f = lintNote(withField('stat_str', '"12"'), REL, registry);
    assert.ok(has(f, 'stat_str', 'integer'), f.join('\n'));
  });

  it('accepts a cultivation character with no stat_* keys', () => {
    const lines = [...LINE_FIELDS, 'realm_stage: 3', 'realm_stage_label: "Late"', 'physique: "Frost Marrow Body"'];
    assert.deepEqual(lintNote(note(lines), REL, registry), []);
  });

  it('flags a non-integer t_year', () => {
    const f = lintNote(withField('t_year', '"3"'), REL, registry);
    assert.ok(has(f, 't_year', 'integer'), f.join('\n'));
  });

  it('appends filename findings', () => {
    const f = lintNote(note(LINE_FIELDS), 'series/demo/cast/方源.md', registry);
    assert.ok(has(f, 'display_name'), f.join('\n'));
  });

  it('every pfs-example block in _studio/schemas lints clean', () => {
    const dir = path.join(repoRoot, '_studio', 'schemas');
    let count = 0;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.md')).sort()) {
      const block = extractBlock(fs.readFileSync(path.join(dir, f), 'utf8'), 'pfs-example');
      if (block === null) continue;
      count++;
      const findings = lintNote('---\n' + block + '\n---\n# Example\n', 'series/demo/example/Example.md', registry);
      assert.deepEqual(findings, [], `${f}:\n${findings.join('\n')}`);
    }
    assert.ok(count >= 12, `expected at least 12 pfs-example blocks, found ${count}`);
  });

  const LOCATION_FIELDS = [
    'type: location',
    'status: canon',
    'schema_version: 1',
    'series: demo',
    'location_kind: city',
    'display_name: "Azure Cloud City"',
    'parent_location: "[[Eastern Reaches]]"',
    'realm_tier: 2',
    'covers: [CW-05]',
  ];

  it('accepts a valid location note', () => {
    const f = lintNote(note(LOCATION_FIELDS, '# Azure Cloud City\n'), 'series/demo/world/Azure Cloud City.md', registry);
    assert.deepEqual(f, []);
  });

  it('flags an item note missing item_kind', () => {
    const lines = ['type: item', 'status: canon', 'schema_version: 1', 'series: demo', 'display_name: "Spirit Stone"'];
    const f = lintNote(note(lines, '# Spirit Stone\n'), 'series/demo/world/Spirit Stone.md', registry);
    assert.ok(has(f, 'item_kind'), f.join('\n'));
  });

  it('flags a scalar covers value', () => {
    const lines = ['type: world', 'status: canon', 'schema_version: 1', 'series: demo', 'area: geography', 'covers: CW-01'];
    const f = lintNote(note(lines, '# Geography\n'), 'series/demo/world/Geography.md', registry);
    assert.ok(has(f, 'list of text values'), f.join('\n'));
  });

  const QUERY_FIELDS = [
    'type: query',
    'status: draft',
    'schema_version: 1',
    'series: demo',
    'query_year: 3',
    'query_track: canon',
  ];
  const QUERY_REL = 'series/demo/queries/as-of.md';

  it('accepts a query note', () => {
    const f = lintNote(note(QUERY_FIELDS, '# As-of query\n'), QUERY_REL, registry);
    assert.deepEqual(f, []);
  });

  it('flags a query_track outside the enum', () => {
    const lines = QUERY_FIELDS.filter((l) => !l.startsWith('query_track:'));
    lines.push('query_track: maybe');
    const f = lintNote(note(lines, '# As-of query\n'), QUERY_REL, registry);
    assert.ok(has(f, 'query_track'), f.join('\n'));
  });

  it('accepts a full character with facet sheet-fields', () => {
    const lines = [
      'type: character',
      'status: canon',
      'schema_version: 1',
      'series: demo',
      'role: mc',
      'sheet_detail: full',
      'display_name: "Lin Wei"',
      'species: human',
      'faction: "[[Azure Cloud Sect]]"',
      'progression_model: cultivation-realms',
      'realm: "Qi Condensation"',
      'realm_tier: 1',
      'spirit_root: "Heavenly Fire Root"',
      'bond_stage: "Trust"',
      'bond_stage_rank: 2',
      't_year: 3',
      't_day: 120',
      't_sort: 3120',
    ];
    const f = lintNote(note(lines, '# Lin Wei\n'), 'series/demo/cast/Lin Wei/Lin Wei.md', registry);
    assert.deepEqual(f, []);
  });

  it('accepts a snapshot with a facet sheet-field', () => {
    const lines = [
      'type: snapshot',
      'status: canon',
      'schema_version: 1',
      'series: demo',
      'character: "[[Lin Wei]]"',
      'track: baseline',
      't_year: 3',
      't_day: 120',
      't_sort: 3120',
      't_label: "Year 3, Frost Moon 12"',
      'book: 1',
      'chapter: 0',
      'story_sort: 1000',
      'precision: book',
      'realm: "Qi Condensation"',
      'realm_tier: 1',
      'floor: 12',
    ];
    const rel = 'series/demo/cast/Lin Wei/snapshots/lin-wei_y0003d120_b01c000_baseline.md';
    const f = lintNote(note(lines, '# Lin Wei, baseline\n'), rel, registry);
    assert.deepEqual(f, []);
  });

  it('every schema doc itself lints clean', () => {
    const dir = path.join(repoRoot, '_studio', 'schemas');
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.md')).sort()) {
      const rel = `_studio/schemas/${f}`;
      const findings = lintNote(fs.readFileSync(path.join(dir, f), 'utf8'), rel, registry);
      assert.deepEqual(findings, [], `${rel}:\n${findings.join('\n')}`);
    }
  });
});

describe('phase 6 heroine lint', () => {
  const HEROINE_REL = 'series/demo/heroines/su-lan-heroine.md';
  const STATE_REL = 'series/demo/STATE.md';
  const HEROINE_FIELDS = [
    'type: heroine',
    'status: canon',
    'schema_version: 1',
    'series: demo',
    'display_name: "Su Lan"',
    'character: "[[Su Lan]]"',
    'faction: "[[Crimson Lotus Valley]]"',
    'archetype: "kuudere rival"',
    'party_role: "formation support"',
    'meet_type: "rival"',
    'book: 1',
    'chapter: 9',
    'story_sort: 1009',
    'bond_at_1: 1009',
    'bond_at_3: 2000',
    'bond_arc_3: "Valley siege"',
    'covers: [HM-02, HM-10]',
    'sources: ["[[demo-D-0014-su-lan]]"]',
  ];
  const STATE_FIELDS = [
    'type: state',
    'status: canon',
    'schema_version: 1',
    'series: demo',
    'display_name: "Demo Series"',
    'logline: "A one-line pitch."',
    'phase: premise',
    'tone: unset',
    'primary_axis: unset',
    'gate_g1: not-started',
    'gate_g2: not-started',
    'gate_g3: not-started',
    'gate_g4: not-started',
    'gate_g5: not-started',
    'gate_g6: not-started',
    'created: 2026-01-15',
  ];
  const lintHeroine = (extra = []) => {
    const keys = extra.map((l) => l.split(':')[0] + ':');
    const lines = [...HEROINE_FIELDS.filter((l) => !keys.some((k) => l.startsWith(k))), ...extra];
    return lintNote(note(lines, '# Su Lan\n'), HEROINE_REL, registry);
  };
  const lintState = (extra) => lintNote(note([...STATE_FIELDS, ...extra], '# Demo: series state\n'), STATE_REL, registry);

  it('accepts a full heroine note', () => {
    assert.deepEqual(lintHeroine(), []);
  });

  it('flags a string bond_at_N', () => {
    const f = lintHeroine(['bond_at_3: "Book 2"']);
    assert.ok(has(f, 'bond_at_3', 'integer'), f.join('\n'));
  });

  it('flags a bond rank outside the pattern', () => {
    const f = lintHeroine(['bond_at_10: 2000']);
    assert.ok(has(f, 'bond_at_10', 'not part of the heroine schema'), f.join('\n'));
  });

  it('flags an unknown pacing preset', () => {
    const f = lintHeroine(['heroine_pacing: glacial']);
    assert.ok(has(f, 'heroine_pacing', 'is not one of'), f.join('\n'));
  });

  it('flags an unknown heat value on STATE', () => {
    const f = lintState(['heat: spicy']);
    assert.ok(has(f, 'heat', 'is not one of'), f.join('\n'));
  });

  it('accepts heat and heroine_pacing values on STATE', () => {
    assert.deepEqual(lintState(['heat: explicit', 'heroine_pacing: steady']), []);
  });

  it('accepts a STATE file without heroine_pacing', () => {
    assert.deepEqual(lintState(['heat: unset']), []);
  });

  it('accepts the love-interest role', () => {
    assert.deepEqual(lintNote(withField('role', 'love-interest'), REL, registry), []);
  });
});

describe('per-type statuses and decision pairing', () => {
  const SESSION_REL = 'series/demo/sessions/2026-01-15-brainstorm-demo-topic.md';
  const DECISION_REL = 'series/demo/decisions/demo-D-0001-demo.md';
  const reg2 = { ...registry, types: { ...registry.types, session: { ...registry.types.session, statuses: ['draft'] } } };
  const session = (status) => note([
    'type: session', `status: ${status}`, 'schema_version: 1', 'series: demo',
    'mode: brainstorm', 'session_date: 2026-01-15',
  ], '# Brainstorm\n');
  const decision = (outcome, status) => note([
    'type: decision', `status: ${status}`, 'schema_version: 1', 'series: demo',
    'decision_id: D-0001', `outcome: ${outcome}`, 'session_date: 2026-01-15',
  ], '# D-0001: Demo\n');

  it('exports the outcome -> status table', () => {
    assert.deepEqual({ ...DECISION_OUTCOME_STATUS }, { accepted: 'canon', rejected: 'rejected', parked: 'idea', revised: 'superseded' });
  });
  it('flags a status outside the type statuses list', () => {
    const f = lintNote(session('canon'), SESSION_REL, reg2);
    assert.ok(has(f, 'status: canon', 'session', 'draft'), f.join('\n'));
  });
  it('accepts a status inside the type statuses list', () => {
    const f = lintNote(session('draft'), SESSION_REL, reg2);
    assert.ok(!f.some((x) => x.includes('status')), f.join('\n'));
  });
  it('reports a ladder violation once, not twice', () => {
    const f = lintNote(session('final'), SESSION_REL, reg2);
    assert.equal(f.filter((x) => x.includes('status: final')).length, 1, f.join('\n'));
  });
  it('flags accepted + rejected', () => {
    const f = lintNote(decision('accepted', 'rejected'), DECISION_REL, registry);
    assert.ok(has(f, 'outcome: accepted', 'status: canon'), f.join('\n'));
  });
  for (const [outcome, status] of [['parked', 'idea'], ['revised', 'superseded'], ['rejected', 'rejected'], ['accepted', 'canon']]) {
    it(`accepts ${outcome} + ${status}`, () => {
      assert.deepEqual(lintNote(decision(outcome, status), DECISION_REL, registry), []);
    });
  }
});

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  PROGRESSION_KEYS,
  RELATIONSHIP_KEYS,
  parseSections,
  parseMarkdownTable,
  diffSnapshots,
  formatSnapshotDiff,
} from '../lib/snapshot-diff.mjs';

const makeSnap = (basename, fm = {}, body = '') => ({
  rel: `series/demo/cast/Lin Wei/snapshots/${basename}.md`,
  basename,
  fm: {
    type: 'snapshot',
    status: 'canon',
    schema_version: 1,
    series: 'demo',
    character: '[[Lin Wei]]',
    track: 'baseline',
    t_year: 1,
    t_day: 0,
    t_sort: 1000,
    t_label: 'Year 1, day 0',
    book: 1,
    chapter: 0,
    story_sort: 1000,
    precision: 'book',
    realm: 'Qi Condensation',
    realm_tier: 1,
    ...fm,
  },
  body,
});

describe('constants', () => {
  it('exports PROGRESSION_KEYS and RELATIONSHIP_KEYS', () => {
    for (const k of ['realm', 'realm_tier', 'realm_stage', 'realm_stage_label', 'level', 'path', 'physique', 'bloodline', 'comprehension', 'grade', 'power_rating']) {
      assert.ok(PROGRESSION_KEYS.includes(k), `missing progression key: ${k}`);
    }
    for (const k of ['faction', 'organization', 'affiliations', 'allies', 'rivals', 'enemies', 'mentors', 'family', 'bonds']) {
      assert.ok(RELATIONSHIP_KEYS.includes(k), `missing relationship key: ${k}`);
    }
  });
});

describe('parseSections', () => {
  it('extracts ## sections preserving order and keeps ### subsections inside', () => {
    const body = [
      '# Lin Wei at Year 1',
      '',
      'Intro line.',
      '',
      '## Stat block',
      '',
      '| Quality | Value |',
      '|---|---|',
      '| Body | Tempered |',
      '',
      '## Techniques / Skills',
      '',
      '### Active',
      '- Flame Palm',
      '',
      '## Condition and goals (as of this point)',
      '',
      'Survive the outer sect trial.',
    ].join('\r\n');

    const sections = parseSections(body);
    assert.deepEqual(Object.keys(sections), [
      'Stat block',
      'Techniques / Skills',
      'Condition and goals (as of this point)',
    ]);
    assert.match(sections['Stat block'], /\| Body \| Tempered \|/);
    assert.match(sections['Techniques / Skills'], /### Active\n- Flame Palm/);
    assert.equal(sections['Condition and goals (as of this point)'], 'Survive the outer sect trial.');
  });

  it('returns {} when there are no ## headings', () => {
    assert.deepEqual(parseSections('# Title only\n\nJust text.'), {});
    assert.deepEqual(parseSections(''), {});
  });
});

describe('parseMarkdownTable', () => {
  it('parses headers and row objects, skipping separator lines and keeping order', () => {
    const text = [
      'Some intro prose.',
      '',
      '| Technique | Grade | Mastery | Notes |',
      '| :--- | :---: | ---: | --- |',
      '| Azure Palm | Earth | Intermediate | [[Elder Mo\\|Mo]] taught this |',
      '| Iron Step | Mortal | Perfected |  |',
      '',
      'Trailing note.',
    ].join('\n');

    const table = parseMarkdownTable(text);
    assert.deepEqual(table.headers, ['Technique', 'Grade', 'Mastery', 'Notes']);
    assert.equal(table.rows.length, 2);
    assert.deepEqual(table.rows[0], {
      Technique: 'Azure Palm',
      Grade: 'Earth',
      Mastery: 'Intermediate',
      Notes: '[[Elder Mo\\|Mo]] taught this',
    });
    assert.deepEqual(table.rows[1], {
      Technique: 'Iron Step',
      Grade: 'Mortal',
      Mastery: 'Perfected',
      Notes: '',
    });
  });

  it('returns empty headers and rows when no table is present', () => {
    assert.deepEqual(parseMarkdownTable('- Flame Palm\n- Iron Step'), { headers: [], rows: [] });
    assert.deepEqual(parseMarkdownTable(''), { headers: [], rows: [] });
  });
});

describe('diffSnapshots', () => {
  it('detects progression changes, numeric deltas, and facet sheet-fields', () => {
    const a = makeSnap('base', {
      realm: 'Qi Condensation',
      realm_tier: 1,
      realm_stage: 2,
      level: 5,
      path: 'Sword',
      grade: 'C',
      power_rating: 120,
    });
    const b = makeSnap('act1', {
      track: 'actual',
      t_year: 2,
      t_day: 15,
      t_sort: 2015,
      t_label: 'Year 2, day 15',
      book: 1,
      chapter: 24,
      story_sort: 1024,
      precision: 'chapter',
      realizes: '[[lin-wei_y0002d015_b01c024_planned]]',
      realm: 'Foundation Establishment',
      realm_tier: 2,
      realm_stage: 1,
      level: 12,
      path: 'Sword',
      grade: 'B',
      physique: 'Azure Meridian',
      power_rating: 350,
    });

    const diff = diffSnapshots(a, b);
    assert.equal(diff.sameCharacter, true);
    assert.deepEqual(diff.warnings, []);
    assert.deepEqual(diff.progression, [
      { key: 'realm', before: 'Qi Condensation', after: 'Foundation Establishment' },
      { key: 'realm_tier', before: 1, after: 2, delta: 1 },
      { key: 'realm_stage', before: 2, after: 1, delta: -1 },
      { key: 'level', before: 5, after: 12, delta: 7 },
      { key: 'physique', before: null, after: 'Azure Meridian' },
      { key: 'grade', before: 'C', after: 'B' },
      { key: 'power_rating', before: 120, after: 350, delta: 230 },
    ]);
    assert.ok(diff.axes.some((x) => x.key === 'track' && x.before === 'baseline' && x.after === 'actual'));
    assert.ok(diff.axes.some((x) => x.key === 'realizes' && x.after === 'lin-wei_y0002d015_b01c024_planned'));
  });

  it('detects stat_* frontmatter deltas and ## Stat block table row changes', () => {
    const a = makeSnap('s1', { stat_str: 10, stat_int: 14, stat_luck: 3 }, [
      '## Stat block',
      '| Quality | Value | Notes |',
      '|---|---|---|',
      '| Vitality | 100 | Base |',
      '| Qi Pool | 50 | Thin |',
      '| Old Curse | 1 | Lingering |',
    ].join('\n'));
    const b = makeSnap('s2', { stat_str: 18, stat_int: 14, stat_agi: 12 }, [
      '## Stat block',
      '| Quality | Value | Notes |',
      '|---|---|---|',
      '| Vitality | 250 | Tempered |',
      '| Qi Pool | 50 | Thin |',
      '| Sword Intent | 1 | Awakened |',
    ].join('\n'));

    const diff = diffSnapshots(a, b);
    assert.deepEqual(diff.stats.frontmatter, [
      { key: 'stat_agi', before: null, after: 12 },
      { key: 'stat_luck', before: 3, after: null },
      { key: 'stat_str', before: 10, after: 18, delta: 8 },
    ]);
    assert.equal(diff.stats.table.added.length, 1);
    assert.equal(diff.stats.table.added[0].key, 'Sword Intent');
    assert.equal(diff.stats.table.removed.length, 1);
    assert.equal(diff.stats.table.removed[0].key, 'Old Curse');
    assert.equal(diff.stats.table.changed.length, 1);
    assert.equal(diff.stats.table.changed[0].key, 'Vitality');
    assert.deepEqual(diff.stats.table.changed[0].changes, [
      { column: 'Value', before: '100', after: '250' },
      { column: 'Notes', before: 'Base', after: 'Tempered' },
    ]);
  });

  it('diffs abilities and equipment tables (added, removed, upgraded)', () => {
    const a = makeSnap('s1', {}, [
      '## Techniques / Skills',
      '| Technique | Grade | Mastery | Notes |',
      '|---|---|---|---|',
      '| Azure Palm | Mortal | Beginner | |',
      '| Cracked Fist | Mortal | Basic | Discarded later |',
      '',
      '## Equipment / Treasures',
      '| Item | Grade | Notes |',
      '|---|---|---|',
      '| Iron Sword | Common | Chipped |',
      '| Wooden Token | Common | Outer sect |',
    ].join('\n'));
    const b = makeSnap('s2', {}, [
      '## Techniques / Skills',
      '| Technique | Grade | Mastery | Notes |',
      '|---|---|---|---|',
      '| Azure Palm | Mortal | Perfected | Refined |',
      '| Cloud Step | Earth | Beginner | Movement |',
      '',
      '## Equipment / Treasures',
      '| Item | Grade | Notes |',
      '|---|---|---|',
      '| Iron Sword | Common | Chipped |',
      '| Jade Pendant | Spirit | Protects mind |',
    ].join('\n'));

    const diff = diffSnapshots(a, b);
    assert.equal(diff.abilities.mode, 'table');
    assert.deepEqual(diff.abilities.added.map((r) => r.key), ['Cloud Step']);
    assert.deepEqual(diff.abilities.removed.map((r) => r.key), ['Cracked Fist']);
    assert.deepEqual(diff.abilities.changed.map((r) => r.key), ['Azure Palm']);

    assert.equal(diff.equipment.mode, 'table');
    assert.deepEqual(diff.equipment.added.map((r) => r.key), ['Jade Pendant']);
    assert.deepEqual(diff.equipment.removed.map((r) => r.key), ['Wooden Token']);
    assert.deepEqual(diff.equipment.changed, []);
  });

  it('falls back to normalized line diff when sections use prose or bullets', () => {
    const a = makeSnap('s1', {}, [
      '## Techniques / Skills',
      '- Azure Palm (Beginner)',
      '- Cracked Fist',
      '',
      '## Equipment / Treasures',
      'Carries a chipped iron sword.',
    ].join('\n'));
    const b = makeSnap('s2', {}, [
      '## Techniques / Skills',
      '- Azure Palm (Perfected)',
      '- Cloud Step',
      '',
      '## Equipment / Treasures',
      'Carries a chipped iron sword.',
      'Wears a jade pendant.',
    ].join('\n'));

    const diff = diffSnapshots(a, b);
    assert.equal(diff.abilities.mode, 'lines');
    assert.deepEqual(diff.abilities.added, ['- Azure Palm (Perfected)', '- Cloud Step']);
    assert.deepEqual(diff.abilities.removed, ['- Azure Palm (Beginner)', '- Cracked Fist']);
    assert.equal(diff.equipment.mode, 'lines');
    assert.deepEqual(diff.equipment.added, ['Wears a jade pendant.']);
    assert.deepEqual(diff.equipment.removed, []);
  });

  it('diffs relationship frontmatter links (normalized) and ## Relationships body', () => {
    const a = makeSnap('s1', {
      faction: '[[Azure Cloud Sect|Azure Sect]]',
      allies: ['[[Su Yan]]', '[[Old Chen]]'],
      rivals: ['[[Zhao Ming]]'],
      mentors: ['[[Elder Mo]]'],
    }, [
      '## Relationships',
      '- [[Su Yan]]: fellow outer disciple',
      '- [[Elder Mo]]: strict teacher',
    ].join('\n'));
    const b = makeSnap('s2', {
      faction: '[[Crimson Sword Pavilion]]',
      allies: ['[[Su Yan]]', '[[Han Li#bio|Han Li]]'],
      rivals: [],
      enemies: ['[[Zhao Ming]]'],
      mentors: ['[[Elder Mo]]'],
    }, [
      '## Relationships',
      '- [[Su Yan]]: trusted partner',
      '- [[Elder Mo]]: strict teacher',
    ].join('\n'));

    const diff = diffSnapshots(a, b);
    assert.deepEqual(diff.relationships.fields, [
      { field: 'faction', added: ['Crimson Sword Pavilion'], removed: ['Azure Cloud Sect'] },
      { field: 'allies', added: ['Han Li'], removed: ['Old Chen'] },
      { field: 'rivals', added: [], removed: ['Zhao Ming'] },
      { field: 'enemies', added: ['Zhao Ming'], removed: [] },
    ]);
    assert.equal(diff.relationships.body.mode, 'lines');
    assert.deepEqual(diff.relationships.body.added, ['- [[Su Yan]]: trusted partner']);
    assert.deepEqual(diff.relationships.body.removed, ['- [[Su Yan]]: fellow outer disciple']);
  });

  it('diffs Condition and goals and Knows / doesnt know when changed', () => {
    const a = makeSnap('s1', {}, [
      '## Condition and goals (as of this point)',
      'Injured; wants to pass the exam.',
      '',
      "## Knows / doesn't know",
      'Knows the sect elder is corrupt.',
    ].join('\n'));
    const b = makeSnap('s2', {}, [
      '## Condition and goals (as of this point)',
      'Recovered; wants to enter the inner sect.',
      '',
      "## Knows / doesn't know",
      'Knows the sect elder is corrupt.',
    ].join('\n'));

    const diff = diffSnapshots(a, b);
    assert.equal(diff.sections.length, 1);
    assert.equal(diff.sections[0].heading, 'Condition and goals (as of this point)');
    assert.deepEqual(diff.sections[0].removed, ['Injured; wants to pass the exam.']);
    assert.deepEqual(diff.sections[0].added, ['Recovered; wants to enter the inner sect.']);
  });

  it('warns when the two snapshots belong to different characters', () => {
    const a = makeSnap('lin', { character: '[[Lin Wei]]' });
    const b = makeSnap('su', { character: '[[Su Yan]]' });
    const diff = diffSnapshots(a, b);
    assert.equal(diff.sameCharacter, false);
    assert.equal(diff.warnings.length, 1);
    assert.match(diff.warnings[0], /Lin Wei.*Su Yan/);
  });

  it('reports no changes for identical snapshots', () => {
    const a = makeSnap('same', { stat_str: 10, allies: ['[[Su Yan]]'] }, '## Condition and goals (as of this point)\nSteady.');
    const diff = diffSnapshots(a, a);
    assert.equal(diff.sameCharacter, true);
    assert.deepEqual(diff.axes, []);
    assert.deepEqual(diff.progression, []);
    assert.deepEqual(diff.stats.frontmatter, []);
    assert.deepEqual(diff.stats.table.added, []);
    assert.deepEqual(diff.stats.table.removed, []);
    assert.deepEqual(diff.stats.table.changed, []);
    assert.deepEqual(diff.relationships.fields, []);
    assert.deepEqual(diff.sections, []);
    assert.deepEqual(diff.warnings, []);
    const formatted = formatSnapshotDiff(diff);
    assert.equal(formatted.at(-1), 'DIFF no changes');
  });
});

describe('formatSnapshotDiff', () => {
  it('formats grouped scannable lines ending with DIFF summary', () => {
    const a = makeSnap('s1', {
      realm: 'Qi Condensation',
      realm_tier: 1,
      stat_str: 10,
      allies: ['[[Old Chen]]'],
      character: '[[Lin Wei]]',
    }, [
      '## Stat block',
      '| Quality | Value |',
      '|---|---|',
      '| Body | Weak |',
      '## Techniques / Skills',
      '| Technique | Mastery |',
      '|---|---|',
      '| Palm | Basic |',
      '## Equipment / Treasures',
      '- Iron Sword',
      '## Condition and goals (as of this point)',
      'Survive.',
    ].join('\n'));
    const b = makeSnap('s2', {
      track: 'planned',
      revision: 2,
      supersedes: '[[s1]]',
      realm: 'Foundation',
      realm_tier: 2,
      stat_str: 15,
      allies: ['[[Su Yan]]'],
      character: '[[Su Yan]]',
    }, [
      '## Stat block',
      '| Quality | Value |',
      '|---|---|',
      '| Body | Strong |',
      '## Techniques / Skills',
      '| Technique | Mastery |',
      '|---|---|',
      '| Palm | Master |',
      '## Equipment / Treasures',
      '- Spirit Sword',
      '## Condition and goals (as of this point)',
      'Dominate.',
    ].join('\n'));

    const lines = formatSnapshotDiff(diffSnapshots(a, b));
    assert.ok(lines.some((l) => l.startsWith('FROM s1')));
    assert.ok(lines.some((l) => l.startsWith('TO s2')));
    assert.ok(lines.some((l) => l.startsWith('AXES ')));
    assert.ok(lines.some((l) => l.startsWith('PROGRESSION realm_tier: 1 -> 2 (+1)')));
    assert.ok(lines.some((l) => l.startsWith('STATS stat_str: 10 -> 15 (+5)')));
    assert.ok(lines.some((l) => l.startsWith('STATS ~ Body:')));
    assert.ok(lines.some((l) => l.startsWith('ABILITIES ~ Palm:')));
    assert.ok(lines.some((l) => l.startsWith('EQUIPMENT + - Spirit Sword')));
    assert.ok(lines.some((l) => l.startsWith('RELATIONSHIPS allies + Su Yan')));
    assert.ok(lines.some((l) => l.startsWith('RELATIONSHIPS allies - Old Chen')));
    assert.ok(lines.some((l) => l.startsWith('OTHER Condition and goals')));
    assert.ok(lines.some((l) => l.startsWith('WARN ')));
    assert.match(lines.at(-1), /^DIFF \d+ change\(s\)$/);
  });
});

describe('diffSnapshots section completeness', () => {
  const snap = (name, lines, fm = {}) => makeSnap(name, fm, lines.join('\n'));
  const abilities = (palm, pill, note) => [
    '## Techniques / Skills',
    '### Abilities',
    '| Ability | Grade |',
    '|---|---|',
    `| Azure Palm | ${palm} |`,
    '',
    '### Resources held',
    '| Resource | Quantity |',
    '|---|---|',
    `| Qi Pill | ${pill} |`,
    '',
    note,
  ];

  it('compares every table in a section and the text around them', () => {
    const diff = diffSnapshots(
      snap('s1', abilities('Mortal', 'a few', 'Cannot yet fly.')),
      snap('s2', abilities('Mortal', 'none', 'Can glide briefly.')),
    );
    assert.deepEqual(diff.abilities.changed.map((r) => r.key), ['Qi Pill']);
    assert.deepEqual(diff.abilities.added, []);
    assert.deepEqual(diff.abilities.removed, []);
    assert.deepEqual(diff.abilities.lines, { added: ['Can glide briefly.'], removed: ['Cannot yet fly.'] });

    const lines = formatSnapshotDiff(diff);
    assert.ok(lines.includes('ABILITIES ~ Qi Pill: Quantity a few -> none'));
    assert.ok(lines.includes('ABILITIES + Can glide briefly.'));
    assert.equal(lines.at(-1), 'DIFF 3 change(s)');
  });

  it('keeps stat block text beside the table', () => {
    const block = (mood) => ['## Stat block', '| Quality | Value |', '|---|---|', '| Body | Weak |', '', mood];
    const diff = diffSnapshots(snap('s1', block('Poisoned.')), snap('s2', block('Cured.')));
    assert.deepEqual(diff.stats.lines, { added: ['Cured.'], removed: ['Poisoned.'] });
    assert.equal(formatSnapshotDiff(diff).at(-1), 'DIFF 2 change(s)');
  });

  it('joins repeated headings instead of keeping only the last', () => {
    const sections = parseSections('## Relationships\nfirst\n## Change notes\nx\n## Relationships\nsecond');
    assert.equal(sections.Relationships, 'first\nsecond');
  });

  it('reports species and role changes as progression', () => {
    const diff = diffSnapshots(
      makeSnap('s1', { species: 'human', role: 'rival' }),
      makeSnap('s2', { species: 'half-dragon', role: 'supporting' }),
    );
    assert.deepEqual(diff.progression.map((p) => p.key), ['species', 'role']);
  });
});

describe('diffSnapshots placeholder sections', () => {
  const gear = (name, text) => makeSnap(name, {}, `## Equipment / Treasures\n\n${text}`);
  const table = '| Item | Grade |\n|---|---|\n| Porter frame | Common |';
  const placeholders = [
    'None recorded.', 'None yet.', 'None.', '(none)', '- None recorded.',
    '(none: stat-line character; a baseline only on request, D-07)',
  ];

  it('diffs a placeholder against a table as rows, both ways', () => {
    for (const text of placeholders) {
      const gained = diffSnapshots(gear('s1', text), gear('s2', table));
      assert.equal(gained.equipment.mode, 'table', text);
      assert.deepEqual(gained.equipment.added.map((r) => r.key), ['Porter frame'], text);
      assert.equal(formatSnapshotDiff(gained).at(-1), 'DIFF 1 change(s)', text);

      const lost = diffSnapshots(gear('s1', table), gear('s2', text));
      assert.deepEqual(lost.equipment.removed.map((r) => r.key), ['Porter frame'], text);
      assert.equal(formatSnapshotDiff(lost).at(-1), 'DIFF 1 change(s)', text);
    }
  });

  it('treats a placeholder as an empty section everywhere', () => {
    const body = (rel, goals) => `## Relationships\n${rel}\n## Condition and goals (as of this point)\n${goals}`;
    const same = diffSnapshots(makeSnap('s1', {}, body('None recorded.', 'None yet.')), makeSnap('s2', {}, body('', '(none)')));
    assert.equal(formatSnapshotDiff(same).at(-1), 'DIFF no changes');

    const filled = diffSnapshots(makeSnap('s1', {}, body('None recorded.', 'None yet.')), makeSnap('s2', {}, body('Knows Mo.', 'Survive.')));
    assert.deepEqual(filled.relationships.body.added, ['Knows Mo.']);
    assert.deepEqual(filled.relationships.body.removed, []);
    assert.deepEqual(filled.sections[0].removed, []);
  });

  it('keeps prose that only starts with "None"', () => {
    const diff = diffSnapshots(gear('s1', 'None with a class. Host work has taught him.'), gear('s2', table));
    assert.equal(diff.equipment.mode, 'lines');
    assert.ok(diff.equipment.removed.includes('None with a class. Host work has taught him.'));
  });
});

const CLI = fileURLToPath(new URL('../snapshot-diff.mjs', import.meta.url));

describe('snapshot-diff CLI', () => {
  const dir = 'series/demo/cast/Lin Wei/snapshots';
  const A = 'lin-wei_y0001d000_b01c000_baseline';
  const B = 'lin-wei_y0002d015_b01c024_actual';
  let root;

  const write = (rel, text) => {
    const abs = path.join(root, ...rel.split('/'));
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, text);
  };
  const note = (track, tier) => `---\ntype: snapshot\nstatus: canon\ncharacter: "[[Lin Wei]]"\ntrack: ${track}\nrealm_tier: ${tier}\n---\n# Lin Wei\n`;
  const run = (args, cwd = root) => spawnSync(process.execPath, [CLI, ...args, '--root', root], { cwd, encoding: 'utf8' });

  before(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'pfs-snapdiff-'));
    write('series/ACTIVE.md', '---\nactive: "demo"\n---\n# Active\n');
    write(`${dir}/${A}.md`, note('baseline', 1));
    write(`${dir}/${B}.md`, note('actual', 2));
    write('series/demo/cast/Lin Wei/Lin Wei.md', '---\ntype: character\n---\n# Lin Wei\n');
  });
  after(() => fs.rmSync(root, { recursive: true, force: true }));

  const expectDiff = (r) => {
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /PROGRESSION realm_tier: 1 -> 2 \(\+1\)/);
    assert.match(r.stdout, /DIFF 1 change\(s\)/);
  };

  it('resolves vault-relative paths', () => {
    expectDiff(run([`${dir}/${A}.md`, `${dir}/${B}.md`]));
  });

  it('resolves paths relative to cwd', () => {
    expectDiff(run([`${A}.md`, `${B}.md`], path.join(root, ...dir.split('/'))));
  });

  it('resolves basenames via ACTIVE.md, with or without .md', () => {
    expectDiff(run([A, `${B}.md`]));
  });

  it('resolves basenames via --series', () => {
    expectDiff(run([A, B, '--series', 'demo']));
  });

  it('prints the diff as JSON', () => {
    const r = run([A, B, '--json']);
    assert.equal(r.status, 0, r.stderr);
    const out = JSON.parse(r.stdout);
    assert.deepEqual(Object.keys(out), ['from', 'to', 'sameCharacter', 'axes', 'progression', 'stats', 'abilities', 'equipment', 'relationships', 'sections', 'warnings']);
    assert.equal(out.from.rel, `${dir}/${A}.md`);
  });

  const expectUsage = (args, pattern) => {
    const r = run(args);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /^snapshot-diff: /);
    assert.match(r.stderr, pattern);
    assert.equal(r.stdout, '');
  };

  it('exits 2 on the wrong number of arguments or an unknown flag', () => {
    expectUsage([], /two snapshots/);
    expectUsage([A], /two snapshots/);
    expectUsage([A, B, A], /two snapshots/);
    expectUsage([A, B, '--nope'], /nope/);
  });

  it('exits 2 on a bad series slug', () => {
    expectUsage([A, B, '--series', '../demo'], /bad series slug/);
  });

  it('exits 2 on a missing snapshot or a non-snapshot note', () => {
    expectUsage([A, 'nope'], /snapshot not found: nope/);
    expectUsage([A, `${dir}/nope.md`], /snapshot not found/);
    expectUsage([A, 'series/demo/cast/Lin Wei/Lin Wei.md'], /not a snapshot note/);
  });
});

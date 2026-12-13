import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { BANNED_LINE_RE, normalizeName, nameTokens, parseBannedList, checkNames } from '../lib/names.mjs';
import { EXCLUDED_BASENAMES, inScope } from '../lib/frontmatter.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const STUDIO_SRC = '_studio/naming/BANNED-NAMES.md';
const SERIES_SRC = 'series/demo/BANNED-NAMES.md';

// Inline fixtures only (never .md files in the repo).
const STUDIO_LIST = [
  '# Banned names (studio)',
  '',
  'Intro prose. - not an entry because it is outside the Names section',
  '',
  '- Ignored | seed (outside the section)',
  '',
  '## Names',
  '',
  '- Kael | seed',
  '- Voss | seed',
  '- Thorne | seed (surname)',
  '',
].join('\n');

const SERIES_LIST = [
  '# Banned names (demo)',
  '',
  '## Names',
  '',
  '- Lin Mo | seen 2026-12-12 [[2026-12-12-brainstorm-sects]] (author flag)',
  '',
].join('\n');

describe('BANNED_LINE_RE', () => {
  it('matches the line grammar', () => {
    assert.equal(String(BANNED_LINE_RE), String(/^- ([^|]+?)\s*\|\s*(seed|seen)\b\s*(.*)$/));
    const m = '- Voss | seed (surname)'.match(BANNED_LINE_RE);
    assert.deepEqual([m[1], m[2], m[3]], ['Voss', 'seed', '(surname)']);
  });
});

describe('normalizeName / nameTokens', () => {
  it('normalizes diacritics, case and whitespace', () => {
    assert.equal(normalizeName('Élara '), 'elara');
    assert.equal(normalizeName('  Lin   Wei '), 'lin wei');
  });
  it('splits on whitespace, apostrophes and hyphens', () => {
    assert.deepEqual(nameTokens("Kael'thas Voss-Ren"), ['kael', 'thas', 'voss', 'ren']);
  });
});

describe('parseBannedList', () => {
  it('reads only the Names section', () => {
    const { entries, errors } = parseBannedList(STUDIO_LIST, STUDIO_SRC);
    assert.deepEqual(errors, []);
    assert.deepEqual(entries, [
      { name: 'Kael', kind: 'seed', note: '', source: STUDIO_SRC },
      { name: 'Voss', kind: 'seed', note: '', source: STUDIO_SRC },
      { name: 'Thorne', kind: 'seed', note: '(surname)', source: STUDIO_SRC },
    ]);
  });

  it('keeps the seen note', () => {
    const { entries } = parseBannedList(SERIES_LIST, SERIES_SRC);
    assert.equal(entries[0].name, 'Lin Mo');
    assert.equal(entries[0].kind, 'seen');
    assert.equal(entries[0].note, '2026-12-12 [[2026-12-12-brainstorm-sects]] (author flag)');
  });

  it('reports unparseable lines and tolerates CRLF', () => {
    const text = '## Names\r\n- Kael | seed\r\n- Broken line\r\n## Other\r\n- Not | seed\r\n';
    const { entries, errors } = parseBannedList(text, STUDIO_SRC);
    assert.equal(entries.length, 1);
    assert.deepEqual(errors, [`${STUDIO_SRC}: cannot parse "- Broken line"`]);
  });
});

describe('checkNames', () => {
  const banned = [
    ...parseBannedList(STUDIO_LIST, STUDIO_SRC).entries,
    ...parseBannedList(SERIES_LIST, SERIES_SRC).entries,
  ];
  const existing = [{ name: 'Lin Wei', rel: 'series/demo/cast/Lin Wei/Lin Wei.md' }];

  it('classifies banned, near, taken and free', () => {
    const r = checkNames(['Kael Voss', 'Kaelith', 'Lin Wei', 'Mo Chen'], { banned, existing });
    assert.deepEqual(r.map((x) => x.status), ['banned', 'near', 'taken', 'free']);
    assert.deepEqual(r[0].banned, ['Kael (studio seed)', 'Voss (studio seed)']);
    assert.deepEqual(r[1].near, ['Kael (studio seed)']);
    assert.deepEqual(r[2].taken, ['series/demo/cast/Lin Wei/Lin Wei.md']);
  });

  it('matches multi-token entries only as consecutive tokens', () => {
    const r = checkNames(['Lin Mo Shan', 'Mo Lin'], { banned, existing: [] });
    assert.deepEqual(r.map((x) => x.status), ['banned', 'free']);
    assert.match(r[0].banned[0], /^Lin Mo \(series seen 2026-12-12/);
  });

  it('labels a note after the kind', () => {
    assert.deepEqual(checkNames(['Ada Thorne'], { banned, existing: [] })[0].banned, ['Thorne (studio seed (surname))']);
  });

  it('applies near only to banned tokens of 4+ characters', () => {
    const r = checkNames(['Vossan', 'Linmora'], { banned, existing: [] });
    assert.deepEqual(r.map((x) => x.status), ['near', 'free']);
  });

  it('matches diacritics-insensitively', () => {
    assert.equal(checkNames(['Káel'], { banned, existing: [] })[0].status, 'banned');
  });

  it('banned outranks taken and every hit is kept', () => {
    const r = checkNames(['Kael'], { banned, existing: [{ name: 'Kael', rel: 'series/demo/cast/Kael.md' }] });
    assert.equal(r[0].status, 'banned');
    assert.deepEqual(r[0].taken, ['series/demo/cast/Kael.md']);
  });
});

describe('studio banned list', () => {
  it('ships seeded and parses cleanly', () => {
    const text = fs.readFileSync(path.join(REPO, '_studio', 'naming', 'BANNED-NAMES.md'), 'utf8');
    assert.ok(text.startsWith('# Banned names (studio)\n'));
    const { entries, errors } = parseBannedList(text, STUDIO_SRC);
    assert.deepEqual(errors, []);
    assert.ok(entries.length >= 10, `only ${entries.length} entries`);
    for (const e of entries) assert.equal(e.kind, 'seed', e.name);
  });

  it('is skipped by the lint hook', () => {
    assert.equal(EXCLUDED_BASENAMES.has('BANNED-NAMES.md'), true);
    assert.equal(inScope('_studio/naming/BANNED-NAMES.md'), false);
    assert.equal(inScope('series/demo/BANNED-NAMES.md'), false);
  });
});

// CLI
function tmpVault(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pfs-names-'));
  for (const [rel, content] of Object.entries(files)) {
    const p = path.join(dir, ...rel.split('/'));
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content);
  }
  return dir;
}
const note = (fm, body) => '---\n' + fm + '\n---\n' + body;
const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'canon-query.mjs');
const run = (root, ...args) => spawnSync(process.execPath, [CLI, ...args, '--root', root], { encoding: 'utf8' });

describe('canon-query check-names', () => {
  const vault = tmpVault({
    '_studio/naming/BANNED-NAMES.md': STUDIO_LIST,
    'series/demo/BANNED-NAMES.md': SERIES_LIST,
    'series/demo/STATE.md': note('type: state\nstatus: canon', '# State\n'),
    'series/demo/cast/Lin Wei/Lin Wei.md': note('type: character\nstatus: canon', '# Lin Wei\n'),
    'series/demo/world/Azure Sect.md': note('type: faction\nstatus: canon\naliases: ["The Blue Hall"]\ndisplay_name: "Azure Cloud Sect"', '# Azure Sect\n'),
    'series/demo/sessions/2026-12-12-brainstorm-names.md': note('type: session\nstatus: draft', '# Mo Chen\n'),
    'series/demo/decisions/Mo Chen.md': note('type: decision\nstatus: canon', '# Mo Chen\n'),
  });

  it('prints one line per candidate in input order plus a count', () => {
    const r = run(vault, 'check-names', '--series', 'demo', '--names', 'Kael Voss,Kaelith,Lin Wei,Mo Chen');
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(r.stdout.trim().split(/\r?\n/), [
      'banned: Kael Voss -> Kael (studio seed); Voss (studio seed)',
      'near: Kaelith -> Kael (studio seed)',
      'taken: Lin Wei -> series/demo/cast/Lin Wei/Lin Wei.md',
      'free: Mo Chen',
      '4 candidate(s): 1 free, 1 banned, 1 taken, 1 near',
    ]);
  });

  it('uses display_name and aliases as existing names', () => {
    const r = run(vault, 'check-names', '--series', 'demo', '--names', 'the blue hall, Azure Cloud Sect');
    assert.equal(r.status, 0, r.stderr);
    const lines = r.stdout.trim().split(/\r?\n/);
    assert.equal(lines[0], 'taken: the blue hall -> series/demo/world/Azure Sect.md');
    assert.equal(lines[1], 'taken: Azure Cloud Sect -> series/demo/world/Azure Sect.md');
  });

  it('works without a series banned list', () => {
    const v = tmpVault({
      '_studio/naming/BANNED-NAMES.md': STUDIO_LIST,
      'series/demo/STATE.md': note('type: state\nstatus: canon', '# State\n'),
    });
    const r = run(v, 'check-names', '--series', 'demo', '--names', 'Lin Mo');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^free: Lin Mo/);
  });

  it('fails without --names', () => {
    assert.equal(run(vault, 'check-names', '--series', 'demo').status, 2);
    assert.equal(run(vault, 'check-names', '--series', 'demo', '--names', ' , ').status, 2);
  });
});

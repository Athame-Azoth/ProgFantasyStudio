import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { loadRegistry } from '../lib/schemas.mjs';
import { splitFrontmatter, inScope, lintNote } from '../lib/frontmatter.mjs';
import { resolveAsOf, linkTarget, cutoffFor } from '../lib/cast.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const registry = loadRegistry(repoRoot);
const SKELETON_REL = '_studio/skeleton/SKELETON.md';
const SKELETON_PATH = path.join(repoRoot, '_studio', 'skeleton', 'SKELETON.md');
const TPL = '<' + '%';

function readLf(p) {
  return fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
}

function skeletonText() {
  return readLf(SKELETON_PATH);
}

function seriesFiles(text) {
  const re = /^````md series-file (\S+)\n([\s\S]*?)\n````[ \t]*$/gm;
  const out = {};
  for (const m of text.matchAll(re)) out[m[1]] = m[2] + '\n';
  return out;
}

function folders(text) {
  const m = text.match(/^```text series-folders\n([\s\S]*?)\n```/m);
  return m ? m[1].split('\n').map((s) => s.trim()).filter(Boolean) : null;
}

function substitute(body) {
  return body
    .replaceAll('{{slug}}', 'demo')
    .replaceAll('{{title}}', 'Ashfall')
    .replaceAll('{{logline}}', 'A test logline.')
    .replaceAll('{{date}}', '2026-01-15');
}

function walk(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

describe('series skeleton', () => {
  it('lists exactly the nine series folders', () => {
    assert.deepEqual(folders(skeletonText()), ['sessions', 'decisions', 'parking', 'world', 'system', 'cast', 'heroines', 'story', 'plans']);
  });

  it('has exactly the five series-file targets', () => {
    assert.deepEqual(Object.keys(seriesFiles(skeletonText())).sort(), ['CLAUDE.md', 'STATE.md', 'dashboard.base', 'parking/PARKING.md', 'queries/as-of.md']);
  });

  it('leaves no placeholder after substitution', () => {
    for (const [target, body] of Object.entries(seriesFiles(skeletonText()))) {
      assert.ok(!substitute(body).includes('{{'), `placeholder left in ${target}`);
    }
  });

  it('STATE body lints clean and has unset placeholders', () => {
    const state = substitute(seriesFiles(skeletonText())['STATE.md']);
    assert.deepEqual(lintNote(state, 'series/demo/STATE.md', registry), []);
    for (const needle of ['status: canon', 'facets: []', 'tone: unset', 'heat: unset', 'heroine_pacing: unset', 'primary_axis: unset', 'open_questions: 0', '[[series/demo/parking/PARKING|PARKING]]', '/pfs:promote --direct set composition']) {
      assert.ok(state.includes(needle), `STATE missing ${needle}`);
    }
  });

  it('CLAUDE body is short and out of lint scope', () => {
    const claude = substitute(seriesFiles(skeletonText())['CLAUDE.md']);
    assert.equal(inScope('series/demo/CLAUDE.md'), false);
    assert.ok(claude.split('\n').length < 60, 'series CLAUDE.md must stay under 60 lines');
    assert.ok(claude.includes('plans/'), 'series CLAUDE.md must list plans/');
  });

  it('PARKING body is a frontmatter-free Bases index', () => {
    const parking = substitute(seriesFiles(skeletonText())['parking/PARKING.md']);
    assert.equal(inScope('series/demo/parking/PARKING.md'), false);
    assert.ok(!parking.startsWith('---'));
    assert.ok(parking.startsWith('# Parking lot'));
    assert.ok(parking.includes('```base'));
    assert.ok(parking.includes('file.inFolder("series/demo/parking")'));
    assert.ok(parking.includes('type == "parking"'));
  });

  it('SKELETON.md itself lints clean and has no Templater syntax', () => {
    const text = skeletonText();
    assert.deepEqual(lintNote(text, SKELETON_REL, registry), []);
    assert.ok(!text.includes(TPL));
  });

  it('no CLAUDE.md exists under _studio/', () => {
    const hits = walk(path.join(repoRoot, '_studio')).filter((p) => path.basename(p) === 'CLAUDE.md');
    assert.deepEqual(hits, []);
  });
});

describe('series dashboard (CHR-06)', () => {
  const dash = () => YAML.parse(substitute(seriesFiles(skeletonText())['dashboard.base']));

  it('parses as Bases YAML with the seven views', () => {
    const d = dash();
    assert.deepEqual(d.views.map((v) => v.name), ['Cast by tier', 'Latest snapshots', 'Snapshot archive', 'Relationships', 'Gates and open questions', 'Heroine roadmap', 'Outlines']);
    assert.ok(d.filters.and.includes('file.inFolder("series/demo")'));
  });

  it('gates view shows open_questions and every gate', () => {
    const gates = dash().views.find((v) => v.name === 'Gates and open questions');
    assert.ok(gates.filters.and.includes('type == "state"'));
    for (const col of ['open_questions', 'gate_g1', 'gate_g2', 'gate_g3', 'gate_g4', 'gate_g5', 'gate_g6']) {
      assert.ok(gates.order.includes(col), `gates view missing ${col}`);
    }
  });

  it('roadmap view lists heroines in story order (D-09)', () => {
    const roadmap = dash().views.find((v) => v.name === 'Heroine roadmap');
    assert.ok(roadmap, 'Heroine roadmap view missing');
    assert.ok(roadmap.filters.and.includes('type == "heroine"'));
    assert.deepEqual(roadmap.sort, [{ property: 'story_sort', direction: 'ASC' }]);
    for (const col of ['book', 'chapter', 'bond_at_1', 'bond_at_2', 'bond_at_3', 'bond_at_4', 'bond_at_5', 'heroine_pacing']) {
      assert.ok(roadmap.order.includes(col), `roadmap view missing ${col}`);
    }
  });

  it('outlines view lists outline notes in story order', () => {
    const outlines = dash().views.find((v) => v.name === 'Outlines');
    assert.ok(outlines, 'Outlines view missing');
    assert.ok(outlines.filters.and.includes('type == "outline"'));
    assert.deepEqual(outlines.sort, [{ property: 'story_sort', direction: 'ASC' }]);
    for (const col of ['outline_level', 'book', 'covers']) {
      assert.ok(outlines.order.includes(col), `outlines view missing ${col}`);
    }
  });

  it('is out of lint scope (not a .md note)', () => {
    assert.equal(inScope('series/demo/dashboard.base'), false);
  });
});

// Shared fixtures for the Node resolver and the DataviewJS block (CHR-07, D-22, D-23).
const CAST = 'series/demo/cast';
const FIXTURES = [
  { rel: `${CAST}/aria/aria.md`, fm: { type: 'character', status: 'canon', realm: 'Core Formation', realm_tier: 3, t_sort: 5000, t_label: 'Year 5' } },
  { rel: `${CAST}/aria/snapshots/aria_y0001d000_b01c001_baseline.md`, fm: { type: 'snapshot', status: 'canon', character: '[[aria]]', track: 'baseline', realm: 'Qi Condensation', realm_tier: 1, t_sort: 1000, t_label: 'Year 1', revision: 1 } },
  { rel: `${CAST}/aria/snapshots/aria_y0003d100_b02c010_actual.md`, fm: { type: 'snapshot', status: 'canon', character: '[[aria]]', track: 'actual', realm: 'Foundation', realm_tier: 2, t_sort: 3100, t_label: 'Year 3, day 100', revision: 1 } },
  { rel: `${CAST}/aria/snapshots/aria_y0003d200_b02c020_planned.md`, fm: { type: 'snapshot', status: 'draft', character: '[[aria]]', track: 'planned', realm: 'Core Formation', realm_tier: 3, t_sort: 3200, t_label: 'Year 3, day 200', revision: 1 } },
  { rel: `${CAST}/bran/bran.md`, fm: { type: 'character', status: 'canon', realm: 'Core Formation', realm_tier: 3, t_sort: 4000, t_label: 'Year 4' } },
  { rel: `${CAST}/bran/snapshots/bran_y0002d000_b01c005_baseline.md`, fm: { type: 'snapshot', status: 'canon', character: '[[bran]]', track: 'baseline', realm: 'Foundation', realm_tier: 2, t_sort: 2000, t_label: 'Year 2', revision: 1 } },
  { rel: `${CAST}/bran/snapshots/bran_y0002d000_b01c005_baseline_r2.md`, fm: { type: 'snapshot', status: 'canon', character: '[[bran]]', track: 'baseline', realm: 'Core Formation', realm_tier: 3, t_sort: 2000, t_label: 'Year 2', revision: 2, supersedes: '[[bran_y0002d000_b01c005_baseline]]' } },
  { rel: `${CAST}/cole/cole.md`, fm: { type: 'character', status: 'canon', sheet_detail: 'line', realm: 'Mortal', realm_tier: 0, t_sort: 1500, t_label: 'Year 1, day 500' } },
  { rel: `${CAST}/dara/dara.md`, fm: { type: 'character', status: 'draft', realm: 'Foundation', realm_tier: 2, t_sort: 2500, t_label: 'Year 2, day 500' } },
  { rel: `${CAST}/eve/eve.md`, fm: { type: 'character', status: 'canon', realm: 'Nascent Soul', realm_tier: 4, t_sort: 9000, t_label: 'Year 9' } },
];

function nodeInputs() {
  const characters = [];
  const snapshots = [];
  for (const { rel, fm } of FIXTURES) {
    const base = path.posix.basename(rel, '.md');
    if (fm.type === 'character') characters.push({ rel, name: base, fm });
    else snapshots.push({ rel, basename: base, fm });
  }
  return { characters, snapshots };
}

function dvPages() {
  const relByName = Object.fromEntries(FIXTURES.map(({ rel }) => [path.posix.basename(rel, '.md'), rel]));
  return FIXTURES.map(({ rel, fm }) => {
    const name = path.posix.basename(rel, '.md');
    return {
      ...fm,
      character: fm.character ? { path: relByName[linkTarget(fm.character)] } : undefined,
      supersedes: fm.supersedes ? { path: relByName[linkTarget(fm.supersedes)] } : undefined,
      file: { path: rel, name, link: name, folder: path.posix.dirname(rel) },
    };
  });
}

function asOfBody() {
  return substitute(seriesFiles(skeletonText())['queries/as-of.md']);
}

function runDv(current) {
  const m = asOfBody().match(/```dataviewjs\n([\s\S]*?)\n```/);
  assert.ok(m, 'as-of note needs a dataviewjs block');
  const calls = { pages: [], tables: [], paragraphs: [] };
  const mock = {
    current: () => current,
    pages: (src) => {
      calls.pages.push(src);
      const pages = dvPages();
      return { array: () => pages };
    },
    table: (headers, rows) => calls.tables.push({ headers, rows }),
    paragraph: (t) => calls.paragraphs.push(t),
  };
  new Function('dv', m[1])(mock);
  return calls;
}

function nodeRows({ year, day, track, realmTier }) {
  const rows = resolveAsOf({ ...nodeInputs(), cutoff: cutoffFor({ year, day }), track, realmTier: realmTier ?? null });
  return rows.map((r) => [r.character, r.realm, r.realm_tier, r.t_label, r.snapshot ?? '(head sheet)']);
}

describe('as-of query note (CHR-07)', () => {
  it('lints clean with query frontmatter', () => {
    const body = asOfBody();
    assert.deepEqual(lintNote(body, 'series/demo/queries/as-of.md', registry), []);
    const fm = YAML.parse(splitFrontmatter(body).yaml);
    assert.equal(fm.type, 'query');
    assert.equal(fm.query_track, 'canon');
    assert.ok(body.includes('canon-query.mjs as-of --series demo'));
  });

  const cases = [
    { label: 'canon mode Year 3', input: { year: 3, track: 'canon' } },
    { label: 'canon mode Year 3 at tier 3', input: { year: 3, track: 'canon', realmTier: 3 } },
    { label: 'planned mode Year 3', input: { year: 3, track: 'planned' } },
    { label: 'superseded baseline _r2 (Year 2)', input: { year: 2, track: 'canon' } },
    { label: 'head-sheet fallback and late cutoff (Year 9)', input: { year: 9, track: 'canon' } },
    { label: 'draft head sheet in planned mode (Year 2, day 600)', input: { year: 2, day: 600, track: 'planned' } },
    { label: 'draft head sheet absent in canon mode (Year 2, day 600)', input: { year: 2, day: 600, track: 'canon' } },
  ];

  for (const { label, input } of cases) {
    it(`dataviewjs matches resolveAsOf: ${label}`, () => {
      const current = {
        query_year: input.year,
        query_day: input.day ?? null,
        query_realm_tier: input.realmTier ?? null,
        query_track: input.track,
        file: { folder: 'series/demo/queries' },
      };
      const calls = runDv(current);
      assert.deepEqual(calls.pages, ['"series/demo/cast"']);
      assert.equal(calls.tables.length, 1);
      const expected = nodeRows(input);
      assert.ok(expected.length > 0, 'fixture case should produce rows');
      assert.deepEqual(calls.tables[0].rows, expected);
    });
  }

  it('fixture cases cover the edge rules', () => {
    const y2 = nodeRows({ year: 2, track: 'canon' });
    assert.ok(y2.some((r) => r[4] === 'bran_y0002d000_b01c005_baseline_r2'), 'r2 supersedes baseline');
    assert.ok(!y2.some((r) => r[4] === 'bran_y0002d000_b01c005_baseline'));
    assert.ok(nodeRows({ year: 9, track: 'canon' }).some((r) => r[0] === 'cole' && r[4] === '(head sheet)'));
    assert.ok(nodeRows({ year: 2, day: 600, track: 'planned' }).some((r) => r[0] === 'dara'));
    assert.ok(!nodeRows({ year: 2, day: 600, track: 'canon' }).some((r) => r[0] === 'dara'));
  });

  it('asks for inputs when query_year is unset', () => {
    const calls = runDv({ file: { folder: 'series/demo/queries' } });
    assert.equal(calls.paragraphs.length, 1);
    assert.equal(calls.tables.length, 0);
  });

  it('asks for inputs when dv.current() is undefined', () => {
    const calls = runDv(undefined);
    assert.equal(calls.paragraphs.length, 1);
    assert.equal(calls.tables.length, 0);
  });
});

describe('series/ACTIVE.md', () => {
  const activePath = path.join(repoRoot, 'series', 'ACTIVE.md');

  it('exists with a string active slug and an H1', () => {
    assert.ok(fs.existsSync(activePath));
    const split = splitFrontmatter(readLf(activePath));
    assert.ok(!split.error, 'ACTIVE.md needs frontmatter');
    const yamlText = split.yaml;
    const data = YAML.parse(yamlText);
    assert.equal(typeof data.active, 'string');
    assert.ok(data.active === '' || /^[a-z0-9][a-z0-9-]*$/.test(data.active));
    const body = split.body;
    assert.ok(/^# /m.test(body), 'ACTIVE.md body needs an H1');
  });

  it('is out of lint scope', () => {
    assert.equal(inScope('series/ACTIVE.md'), false);
  });
});

describe('new-series skill', () => {
  const skillPath = path.join(repoRoot, '.claude', 'skills', 'pfs', 'skills', 'new-series', 'SKILL.md');

  it('has plugin frontmatter and a real workflow body', () => {
    const split = splitFrontmatter(readLf(skillPath));
    const data = YAML.parse(split.yaml);
    assert.equal(data.name, 'new-series');
    assert.equal(data['disable-model-invocation'], true);
    const body = split.body;
    assert.ok(!body.includes('Not built yet'));
    for (const needle of ['$ARGUMENTS', '_studio/skeleton/SKELETON.md', 'series/ACTIVE.md', 'STATE.md', 'slug', 'logline']) {
      assert.ok(body.includes(needle), `skill body missing ${needle}`);
    }
  });

  it('has the optional composition step (D-14, D-15, D-20)', () => {
    const body = splitFrontmatter(readLf(skillPath)).body;
    for (const needle of ['canon-query.mjs composition', 'primary_axis', 'series-composition', 'promote/composition.md', 'no decision is written', 'Write heat values']) {
      assert.ok(body.includes(needle), `skill body missing ${needle}`);
    }
    assert.ok(!body.includes('Write facet, tone or heat values.'), 'old Never bullet still present');
  });
});

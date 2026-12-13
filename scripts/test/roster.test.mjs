import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  ROSTER_ROLES, LOVE_INTEREST_ADVISORY, loadHeroineNotes, waivedPairs,
  rosterReport, formatRoster, roadmapRows, formatRoadmap,
} from '../lib/roster.mjs';

// Temp vault built from INLINE string fixtures (never .md files in the repo).
function tmpVault(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pfs-roster-'));
  for (const [rel, content] of Object.entries(files)) {
    const p = path.join(dir, ...rel.split('/'));
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content);
  }
  return dir;
}

const note = (fm, body = '# Note\n') => '---\n' + fm + '\n---\n' + body;

const sheet = (name, fm = {}) => ({
  rel: `series/demo/cast/${name}/${name}.md`,
  name,
  fm: { type: 'character', status: 'canon', role: 'heroine', faction: `[[${name} Sect]]`, path: `${name} path`, ...fm },
  body: '# Sheet\n',
});

const heroineBody = ({ want = 'w', wound = 'x', goal, after = 'She keeps her post.' } = {}) => [
  '# Heroine', '', '## Want, wound and goal', `- Want: ${want}`, `- Wound: ${wound}`, `- Goal: ${goal ?? ''}`,
  '', '## After commitment', after, '', '## Open questions', '',
].join('\n');

const hnote = (name, fm = {}, body = {}) => ({
  rel: `series/demo/heroines/${name.toLowerCase().replace(/ /g, '-')}-heroine.md`,
  name: `${name.toLowerCase().replace(/ /g, '-')}-heroine`,
  fm: {
    type: 'heroine', status: 'canon', character: `[[${name}]]`, archetype: `${name} type`,
    party_role: `${name} role`, meet_type: `${name} meeting`, book: 1, chapter: 1, story_sort: 1001, ...fm,
  },
  body: heroineBody({ goal: `${name} goal`, ...body }),
});

const report = ({ notes, characters, decisions = [], harem = true }) => rosterReport({ notes, characters, decisions, harem });

const twins = () => ({
  characters: [sheet('Ana', { path: 'Sword  Saint' }), sheet('Bea', { path: 'sword saint' })],
  notes: [hnote('Ana', { archetype: 'Kuudere' }), hnote('Bea', { archetype: ' kuudere ' })],
});

const waiver = (status = 'canon') => ({ id: 'D-0009', status, area: 'roster-waiver', affects: ['Bea', 'Ana'] });

describe('constants', () => {
  it('roles and advisory', () => {
    assert.deepEqual(ROSTER_ROLES, ['heroine', 'love-interest']);
    assert.match(LOVE_INTEREST_ADVISORY, /straight male readers/);
    assert.match(LOVE_INTEREST_ADVISORY, /never blocks/);
  });
});

describe('loadHeroineNotes', () => {
  it('returns only type: heroine notes under heroines/', () => {
    const root = tmpVault({
      'series/demo/heroines/ana-heroine.md': note('type: heroine\nstatus: canon'),
      'series/demo/heroines/other.md': note('type: parking\nstatus: idea'),
    });
    const notes = loadHeroineNotes(root, 'demo');
    assert.equal(notes.length, 1);
    assert.equal(notes[0].name, 'ana-heroine');
    assert.equal(notes[0].rel, 'series/demo/heroines/ana-heroine.md');
    assert.equal(notes[0].fm.status, 'canon');
    assert.deepEqual(loadHeroineNotes(root, 'none'), []);
  });
});

describe('rosterReport overlaps', () => {
  it('flags equal archetype and path, ignoring case and spacing', () => {
    const r = report(twins());
    assert.deepEqual(r.overlaps, [{ a: 'Ana', b: 'Bea', fields: ['archetype', 'path'], all: false }]);
    assert.equal(r.count, 2);
    assert.equal(r.skipped, false);
  });

  it('marks all when goal, path, faction and party_role match', () => {
    const r = report({
      characters: [sheet('Ana', { path: 'blade', faction: '[[Lotus]]' }), sheet('Bea', { path: 'blade', faction: '[[Lotus|the Lotus]]' })],
      notes: [hnote('Ana', { party_role: 'support' }, { goal: 'avenge' }), hnote('Bea', { party_role: 'Support' }, { goal: 'Avenge' })],
    });
    assert.equal(r.overlaps.length, 1);
    assert.equal(r.overlaps[0].all, true);
    assert.deepEqual(r.overlaps[0].fields, ['party_role', 'faction', 'path', 'goal']);
    assert.ok(formatRoster(r).includes('OVERLAP Ana x Bea: party_role, faction, path, goal (ALL matrix columns)'));
  });

  it('lists a faction-only match as shared info', () => {
    const r = report({
      characters: [sheet('Ana', { faction: '[[Lotus]]' }), sheet('Bea', { faction: '[[Lotus]]' })],
      notes: [hnote('Ana'), hnote('Bea')],
    });
    assert.deepEqual(r.overlaps, []);
    assert.deepEqual(r.shared, [{ a: 'Ana', b: 'Bea' }]);
    assert.ok(formatRoster(r).includes('SHARED Ana x Bea: faction (info)'));
  });

  it('never matches empty values', () => {
    const r = report({
      characters: [sheet('Ana', { path: '' }), sheet('Bea', { path: '' })],
      notes: [hnote('Ana', { archetype: '' }, { goal: '' }), hnote('Bea', { archetype: '' }, { goal: '' })],
    });
    assert.deepEqual(r.overlaps, []);
  });

  it('compares a heroine with a love interest', () => {
    const r = report({
      characters: [sheet('Ana', { path: 'blade' }), sheet('Cal', { role: 'love-interest', path: 'blade' })],
      notes: [hnote('Ana'), hnote('Cal')],
    });
    assert.deepEqual(r.overlaps, [{ a: 'Ana', b: 'Cal', fields: ['path'], all: false }]);
  });
});

describe('waivers', () => {
  it('waivedPairs keeps canon two-name roster waivers only', () => {
    const map = waivedPairs([
      waiver(),
      { id: 'D-0010', status: 'superseded', area: 'roster-waiver', affects: ['A', 'B'] },
      { id: 'D-0011', status: 'canon', area: 'ladder', affects: ['C', 'D'] },
      { id: 'D-0012', status: 'canon', area: 'roster-waiver', affects: ['E'] },
    ]);
    assert.deepEqual([...map], [['Ana|Bea', 'D-0009']]);
  });

  it('a canon waiver moves the pair to waived', () => {
    const r = report({ ...twins(), decisions: [waiver()] });
    assert.deepEqual(r.overlaps, []);
    assert.deepEqual(r.waived, [{ a: 'Ana', b: 'Bea', decision: 'D-0009' }]);
    assert.ok(formatRoster(r).includes('WAIVED Ana x Bea (D-0009)'));
  });

  it('a superseded waiver flags the pair again', () => {
    const r = report({ ...twins(), decisions: [waiver('superseded')] });
    assert.equal(r.overlaps.length, 1);
    assert.deepEqual(r.waived, []);
  });
});

describe('gaps', () => {
  const details = (r, who) => r.gaps.filter((g) => g.character === who).map((g) => g.detail);

  it('reports a sheet with no note and a note with no sheet', () => {
    const r = report({ characters: [sheet('Ana')], notes: [hnote('Zed')] });
    assert.deepEqual(details(r, 'Ana'), ['no heroine note']);
    assert.deepEqual(details(r, 'Zed'), ['no character sheet']);
  });

  it('reports every missing field', () => {
    const r = report({
      characters: [sheet('Ana', { faction: null, path: '' })],
      notes: [{
        ...hnote('Ana', { faction: undefined, archetype: '', party_role: null, meet_type: undefined, book: null }),
        body: '# Heroine\n\n## Want, wound and goal\n- Want:\n- Wound:  \n\n## After commitment\n\n## Open questions\n',
      }],
    });
    assert.deepEqual(details(r, 'Ana'), [
      'missing faction', 'missing path', 'missing archetype', 'missing party_role', 'missing meet_type',
      'missing introduction (book)', 'missing Want', 'missing Wound', 'missing Goal', 'missing After commitment',
    ]);
    assert.ok(formatRoster(r).includes('GAP Ana: missing Goal'));
  });

  it('falls back to the note faction', () => {
    const r = report({ characters: [sheet('Ana', { faction: null })], notes: [hnote('Ana', { faction: '[[Lotus]]' })] });
    assert.deepEqual(r.gaps, []);
    assert.equal(formatRoster(r).at(-1), 'ROSTER 1 member(s), 0 gap(s), 0 overlap(s)');
  });
});

describe('skips and advisories', () => {
  const withLove = () => ({
    characters: [sheet('Ana', { path: 'blade' }), sheet('Cal', { role: 'love-interest', path: 'blade' })],
    notes: [],
  });

  it('non-harem series is skipped but keeps advisories', () => {
    const r = report({ ...withLove(), harem: false });
    assert.equal(r.skipped, true);
    assert.deepEqual(r.gaps, []);
    assert.deepEqual(r.overlaps, []);
    assert.deepEqual(formatRoster(r), [
      `ADVISORY Cal: ${LOVE_INTEREST_ADVISORY}`,
      'ROSTER skipped: relationship.harem is not declared',
    ]);
  });

  it('a canon love-interest sheet gets the advisory in a harem series', () => {
    const r = report(withLove());
    assert.deepEqual(r.advisories, [`Cal: ${LOVE_INTEREST_ADVISORY}`]);
  });

  it('ignores draft and proposed notes and sheets', () => {
    const r = report({
      characters: [sheet('Ana'), sheet('Bea', { status: 'draft' }), sheet('Cal', { status: 'proposed', role: 'love-interest' })],
      notes: [hnote('Ana', { status: 'draft' }), hnote('Bea', { status: 'proposed' })],
    });
    assert.equal(r.count, 1);
    assert.deepEqual(r.gaps, [{ character: 'Ana', detail: 'no heroine note' }]);
    assert.deepEqual(r.advisories, []);
  });
});

describe('roadmap', () => {
  const notes = () => [
    hnote('Late', { story_sort: null }),
    hnote('Zoe', { story_sort: 1009, bond_at_3: 2000, bond_arc_3: 'Valley siege', bond_at_1: 1009 }),
    hnote('Amy', { story_sort: 1009, status: 'draft', heroine_pacing: 'fast', arc: 'Opening', bond_arc_5: 'Finale' }),
    hnote('Old', { status: 'superseded' }),
    hnote('No', { status: 'rejected' }),
  ];

  it('orders rows and stages, keeps arc-only stages and resolves pacing', () => {
    const rows = roadmapRows(notes(), { statePacing: 'steady' });
    assert.deepEqual(rows.map((r) => r.name), ['Amy', 'Zoe', 'Late']);
    assert.deepEqual(rows[0].stages, [{ rank: 5, story_sort: null, arc: 'Finale' }]);
    assert.equal(rows[0].pacing, 'fast');
    assert.equal(rows[0].inherited, false);
    assert.equal(rows[1].pacing, 'steady');
    assert.equal(rows[1].inherited, true);
    assert.deepEqual(rows[1].stages.map((s) => s.rank), [1, 3]);
    assert.equal(rows[2].story_sort, null);
  });

  it('formats settings and rows', () => {
    const lines = formatRoadmap(roadmapRows(notes(), { statePacing: 'steady' }), { heat: 'sweet', pacing: 'steady' });
    assert.deepEqual(lines, [
      'SETTINGS heat=sweet heroine_pacing=steady',
      'ROADMAP Amy [draft] intro=1009 arc="Opening" pacing=fast stages: 5@? "Finale"',
      'ROADMAP Zoe [canon] intro=1009 pacing=steady (series) stages: 1@1009, 3@2000 "Valley siege"',
      'ROADMAP Late [canon] intro=unset pacing=steady (series) stages: none',
    ]);
  });

  it('prints unset settings and ROADMAP none', () => {
    assert.deepEqual(formatRoadmap([], {}), ['SETTINGS heat=unset heroine_pacing=unset', 'ROADMAP none']);
  });
});

// ---------------------------------------------------------------- CLI
const CLI = fileURLToPath(new URL('../canon-query.mjs', import.meta.url));
const run = (root, ...argv) => spawnSync(process.execPath, [CLI, ...argv, '--root', root], { encoding: 'utf8' });

function cliVault(facets = '[relationship.harem]') {
  const head = (name) => note(`type: character\nstatus: canon\nrole: heroine\nfaction: "[[Lotus ${name}]]"\npath: blade`);
  const story = (name, sort) => note(
    `type: heroine\nstatus: canon\ncharacter: "[[${name}]]"\nbook: 1\nstory_sort: ${sort}\nbond_at_1: ${sort}`,
    heroineBody({ goal: `${name} goal` }),
  );
  return tmpVault({
    'series/demo/STATE.md': note(`type: state\nstatus: canon\nfacets: ${facets}\nheat: sweet\nheroine_pacing: steady`, '# State\n'),
    'series/demo/cast/Ana/Ana.md': head('Ana'),
    'series/demo/cast/Bea/Bea.md': head('Bea'),
    'series/demo/heroines/ana-heroine.md': story('Ana', 2001),
    'series/demo/heroines/bea-heroine.md': story('Bea', 1009),
  });
}

describe('canon-query roster and roadmap', () => {
  it('roster prints overlaps and exits 0', () => {
    const r = run(cliVault(), 'roster', '--series', 'demo');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^OVERLAP Ana x Bea: path$/m);
  });

  it('roster is skipped without the harem facet', () => {
    const r = run(cliVault('[relationship.none]'), 'roster', '--series', 'demo');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^ROSTER skipped/m);
  });

  it('roster --json has the report keys', () => {
    const r = run(cliVault(), 'roster', '--series', 'demo', '--json');
    assert.equal(r.status, 0, r.stderr);
    const out = JSON.parse(r.stdout);
    for (const k of ['series', 'skipped', 'gaps', 'overlaps', 'waived', 'advisories']) assert.ok(k in out, k);
  });

  it('roadmap prints settings and rows in story order', () => {
    const r = run(cliVault(), 'roadmap', '--series', 'demo');
    assert.equal(r.status, 0, r.stderr);
    const lines = r.stdout.trim().split('\n');
    assert.equal(lines[0], 'SETTINGS heat=sweet heroine_pacing=steady');
    assert.match(lines[1], /^ROADMAP Bea \[canon\] intro=1009 /);
    assert.match(lines[2], /^ROADMAP Ana \[canon\] intro=2001 /);
  });

  it('missing --series exits 2', () => {
    const root = cliVault();
    assert.equal(run(root, 'roster').status, 2);
    assert.equal(run(root, 'roadmap').status, 2);
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  nextDecisionId, decisionFileName, parseProposals, parseRuling, decisionTitle,
  listOpenQuestions, readActive, loadSeries, seriesSummary, formatStatusLine,
  findImpact, findNameCollisions, walkMarkdown, readNote,
} from '../lib/canon.mjs';

// Temp vault built from INLINE string fixtures (never .md files in the repo).
function tmpVault(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pfs-canon-'));
  for (const [rel, content] of Object.entries(files)) {
    const p = path.join(dir, ...rel.split('/'));
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content);
  }
  return dir;
}

const note = (fm, body) => '---\n' + fm + '\n---\n' + body;

const SESSION_BODY = [
  '# Session: sect brainstorm',
  '',
  '## Proposals',
  '',
  '### P1: Qi is finite per star system',
  'Ruling: open',
  'Body text.',
  '',
  '### P2: Sects hoard spirit stones',
  'No ruling line here.',
  '',
  '### P3: Sects seal mortal-born talent',
  'Ruling: revised -> P3a',
  '',
  '### P3a: Sects tax mortal-born talent instead',
  'Ruling: accepted -> [[demo-D-0001-x]]',
  '',
  '## Outcomes',
  '',
  '### P9: not a proposal',
  'Ruling: open',
  '',
].join('\n');

const STATE_BODY = '# State\n\n## Open questions\n- [ ] OQ-01 How fast?\n- [x] OQ-02 done\n- [ ] OQ-03 Who?\n\n## Parking lot\n- [ ] not this\n';

function demoVault(extra = {}) {
  return tmpVault({
    'series/ACTIVE.md': note('active: "demo"', '# Active series\n'),
    'series/demo/STATE.md': note('type: state\nstatus: draft', '# State\n\n## Open questions\n- [ ] OQ-01 How fast?\n- [x] OQ-02 done\n'),
    'series/demo/decisions/demo-D-0001-realm-ladder.md': note(
      'type: decision\nstatus: canon\ndecision_id: D-0001\noutcome: accepted\narea: system\nsession_date: 2026-01-01\naffects: ["[[Azure Sect]]"]',
      '# D-0001: Realm ladder\n'),
    'series/demo/decisions/demo-D-0002-qi-finite.md': note(
      'type: decision\nstatus: canon\ndecision_id: D-0002\noutcome: rejected\narea: system\nsession_date: 2026-01-02\naffects: ["[[Azure Sect|the sect]]", "[[Qi#Depletion]]"]',
      '# D-0002: Qi is finite\n'),
    'series/demo/sessions/2026-01-02-brainstorm-qi.md': note('type: session\nstatus: draft\nsession_date: 2026-01-02',
      '# Session\n\n## Proposals\n\n### P1: Qi is finite\nRuling: open\n\n### P2: Qi tides\n\n### P3: Qi wells\nRuling: accepted -> [[demo-D-0001-realm-ladder]]\n'),
    'series/demo/parking/PARKING.md': note('type: parking\nstatus: idea', '# Parking lot\n'),
    'series/demo/parking/tournament-arc.md': note('type: parking\nstatus: idea\nidea_kind: plot', '# Tournament arc\n'),
    'series/demo/system/Qi.md': note('type: concept\nstatus: canon\naliases: ["Spirit Qi"]', '# Qi\n'),
    ...extra,
  });
}

describe('nextDecisionId', () => {
  it('starts at D-0001', () => assert.equal(nextDecisionId([]), 'D-0001'));
  it('takes max+1 and never fills gaps', () => assert.equal(nextDecisionId(['ashfall-D-0001-a.md', 'ashfall-D-0003-b.md']), 'D-0004'));
  it('accepts legacy unprefixed names', () => assert.equal(nextDecisionId(['D-0002-legacy.md']), 'D-0003'));
  it('ignores non-matching names', () => assert.equal(nextDecisionId(['notes.md', 'D-12-x.md', 'ashfall-D-0002-x.txt']), 'D-0001'));
  it('throws when exhausted', () => assert.throws(() => nextDecisionId(['demo-D-9999-x.md']), /exhausted/));
});

describe('decisionFileName', () => {
  it('builds slug-prefixed names', () => assert.equal(decisionFileName('ashfall', 'D-0012', 'qi-finite'), 'ashfall-D-0012-qi-finite.md'));
  it('rejects a bad slug', () => assert.throws(() => decisionFileName('Ash Fall', 'D-0012', 'x')));
  it('rejects a bad id', () => assert.throws(() => decisionFileName('ashfall', 'D-12', 'x')));
  it('rejects a bad topic', () => assert.throws(() => decisionFileName('ashfall', 'D-0012', 'Qi Finite')));
});

describe('parseProposals', () => {
  it('parses only the Proposals section', () => {
    const ps = parseProposals(SESSION_BODY);
    assert.deepEqual(ps.map((p) => p.id), ['P1', 'P2', 'P3', 'P3a']);
    assert.equal(ps[0].title, 'Qi is finite per star system');
    assert.equal(ps[0].ruling, 'open');
    assert.equal(ps[1].ruling, 'open');
    assert.equal(ps[2].ruling, 'revised -> P3a');
    assert.equal(ps[3].ruling, 'accepted -> [[demo-D-0001-x]]');
  });
  it('returns [] without a Proposals section', () => assert.deepEqual(parseProposals('# X\n\n## Outcomes\n### P1: y\n'), []));
  it('handles CRLF', () => assert.deepEqual(parseProposals(SESSION_BODY.replace(/\n/g, '\r\n')), parseProposals(SESSION_BODY)));
});

describe('parseRuling', () => {
  it('accepted', () => assert.deepEqual(parseRuling('accepted -> [[demo-D-0001-x]]'), { verdict: 'accepted', target: 'demo-D-0001-x' }));
  it('rejected with alias', () => assert.deepEqual(parseRuling('rejected -> [[demo-D-0002-y|D-0002]]'), { verdict: 'rejected', target: 'demo-D-0002-y' }));
  it('revised', () => assert.deepEqual(parseRuling('revised -> P3a'), { verdict: 'revised', target: 'P3a' }));
  it('open', () => assert.deepEqual(parseRuling('open'), { verdict: 'open', target: null }));
  it('unknown', () => assert.equal(parseRuling('maybe').verdict, 'unknown'));
});

describe('decisionTitle / listOpenQuestions / readNote', () => {
  it('strips the decision id', () => assert.equal(decisionTitle('# D-0012: Qi is finite\n\n## Proposal'), 'Qi is finite'));
  it('returns other H1 text', () => assert.equal(decisionTitle('# Tournament arc\n'), 'Tournament arc'));
  it('returns empty with no H1', () => assert.equal(decisionTitle('no heading'), ''));
  it('lists unchecked open questions only', () => assert.deepEqual(listOpenQuestions(STATE_BODY), ['OQ-01 How fast?', 'OQ-03 Who?']));
  it('readNote strips BOM and CRLF', () => {
    const r = readNote('\uFEFF---\r\ntype: x\r\n---\r\n# H\r\n');
    assert.deepEqual(r.fm, { type: 'x' });
    assert.equal(r.body, '# H\n');
  });
  it('readNote falls back on bad frontmatter', () => {
    const r = readNote('# no fm\n');
    assert.deepEqual(r.fm, {});
    assert.equal(r.body, '# no fm\n');
  });
});

describe('readActive', () => {
  it('missing', () => assert.equal(readActive(tmpVault({ 'series/x.txt': '' })).reason, 'missing'));
  it('empty', () => assert.equal(readActive(tmpVault({ 'series/ACTIVE.md': note('active: ""', '# A\n') })).reason, 'empty'));
  it('bad-slug', () => assert.equal(readActive(tmpVault({ 'series/ACTIVE.md': note('active: "Bad Slug"', '# A\n') })).reason, 'bad-slug'));
  it('no-folder', () => assert.equal(readActive(tmpVault({ 'series/ACTIVE.md': note('active: demo', '# A\n') })).reason, 'no-folder'));
  it('resolves an existing series', () => {
    const r = readActive(demoVault());
    assert.equal(r.slug, 'demo');
    assert.equal(r.reason, null);
  });
});

describe('loadSeries / seriesSummary / formatStatusLine', () => {
  it('summarizes a series', () => {
    const root = demoVault();
    const s = loadSeries(root, 'demo');
    assert.deepEqual(seriesSummary(s), { slug: 'demo', last: 'D-0002', openQuestions: 1, unpromoted: 2 });
    assert.equal(s.decisions[1].title, 'Qi is finite');
    assert.deepEqual(s.decisions[1].affects, ['Azure Sect', 'Qi']);
    assert.deepEqual(s.parking.map((p) => p.basename), ['tournament-arc']);
    assert.equal(s.parking[0].title, 'Tournament arc');
    assert.equal(s.state.rel, 'series/demo/STATE.md');
  });
  it('formats the status line', () => {
    assert.equal(formatStatusLine({ slug: 'demo', last: 'D-0002', openQuestions: 1, unpromoted: 2 }),
      'Series: demo · last: D-0002 · 1 open questions · 2 unpromoted proposals');
    assert.match(formatStatusLine({ slug: 'demo', last: null, openQuestions: 0, unpromoted: 0 }), /last: none/);
  });
});

describe('findImpact', () => {
  const seriesDir = 'series/demo';
  const targetRel = 'series/demo/system/Qi.md';
  const f = (rel, fm, body) => ({ rel, text: note(fm, body) });
  const files = [
    f(targetRel, 'type: concept\nstatus: canon', '# Qi\nSee [[Qi]].\n'),
    f('series/demo/a.md', 'type: concept\nstatus: canon', '# A\n[[Qi]]\n'),
    f('series/demo/b.md', 'type: concept\nstatus: canon', '# B\n[[qi|the qi]]\n'),
    f('series/demo/c.md', 'type: concept\nstatus: canon', '# C\n[[Qi#Depletion]]\n'),
    f('series/demo/d.md', 'type: concept\nstatus: canon', '# D\n![[Qi]]\n'),
    f('series/demo/e.md', 'type: concept\nstatus: canon', '# E\n[[series/demo/system/Qi]]\n'),
    f('series/demo/g.md', 'type: concept\nstatus: canon\nsources: ["[[Qi]]"]', '# G\n'),
    f('series/demo/qing.md', 'type: concept\nstatus: canon', '# Qing\n[[Qing Dynasty]]\n'),
    f('series/demo/sessions/s.md', 'type: session\nstatus: draft', '# S\n[[Qi]]\n'),
    f('series/demo/decisions/demo-D-0001-x.md', 'type: decision\nstatus: canon', '# D-0001: x\n[[Qi]]\n'),
    f('series/demo/STATE.md', 'type: state\nstatus: draft', '# State\n[[Qi]]\n'),
    f('series/demo/world/Azure Sect.md', 'type: faction\nstatus: canon', '# Azure Sect\n'),
    f('series/demo/alias.md', 'type: concept\nstatus: canon', '# Alias\n[[Spirit Qi]]\n'),
    f('series/demo/cast/Mo/mo_base.md', 'type: snapshot\nstatus: canon\ntrack: baseline', '# Mo\n[[Qi]]\n'),
    f('series/demo/cast/Mo/mo_plan.md', 'type: snapshot\nstatus: draft\ntrack: planned', '# Mo\n[[Qi]]\n'),
    f('series/demo/old.md', 'type: concept\nstatus: superseded', '# Old\n[[Qi]]\n'),
  ];
  const hits = findImpact({ files, seriesDir, targetRel, aliases: ['Spirit Qi'], affects: ['[[Azure Sect]]'] });
  const by = Object.fromEntries(hits.map((h) => [h.path, h]));

  it('catches every wikilink form', () => {
    for (const p of ['a', 'b', 'c', 'd', 'e', 'g']) {
      const h = by[`series/demo/${p}.md`];
      assert.ok(h, `missing ${p}`);
      assert.ok(h.reasons.includes('links-to'));
      assert.equal(h.flaggable, true);
    }
  });
  it('skips non-matching names, sessions, decisions, STATE and the target', () => {
    for (const p of ['series/demo/qing.md', 'series/demo/sessions/s.md', 'series/demo/decisions/demo-D-0001-x.md', 'series/demo/STATE.md', targetRel]) {
      assert.equal(by[p], undefined, p);
    }
  });
  it('includes decision affects', () => assert.deepEqual(by['series/demo/world/Azure Sect.md'].reasons, ['affects']));
  it('marks alias-only links as not flaggable', () => {
    const h = by['series/demo/alias.md'];
    assert.deepEqual(h.reasons, ['alias-only']);
    assert.equal(h.flaggable, false);
  });
  it('never flags baseline snapshots', () => {
    const h = by['series/demo/cast/Mo/mo_base.md'];
    assert.equal(h.flaggable, false);
    assert.match(h.why, /write-once/);
  });
  it('flags planned snapshots', () => assert.equal(by['series/demo/cast/Mo/mo_plan.md'].flaggable, true));
  it('does not flag superseded notes', () => {
    const h = by['series/demo/old.md'];
    assert.equal(h.flaggable, false);
    assert.equal(h.status, 'superseded');
  });
  it('is sorted by path', () => assert.deepEqual(hits.map((h) => h.path), [...hits.map((h) => h.path)].sort()));
});

describe('findNameCollisions / walkMarkdown', () => {
  const rels = ['series/a/parking/tournament-arc.md', 'series/b/world/X.md'];
  it('is case-insensitive', () => assert.deepEqual(findNameCollisions(rels, 'Tournament-Arc'), ['series/a/parking/tournament-arc.md']));
  it('accepts .md', () => assert.deepEqual(findNameCollisions(rels, 'tournament-arc.md'), ['series/a/parking/tournament-arc.md']));
  it('returns [] when free', () => assert.deepEqual(findNameCollisions(rels, 'none'), []));
  it('walks .md files recursively, skipping dot-folders', () => {
    const root = tmpVault({ 'series/a/x.md': '# x\n', 'series/a/y.txt': '', 'series/.hidden/z.md': '# z\n', 'series/b/c/w.md': '# w\n' });
    assert.deepEqual(walkMarkdown(root, 'series'), ['series/a/x.md', 'series/b/c/w.md']);
    assert.deepEqual(walkMarkdown(root, 'missing'), []);
  });
});

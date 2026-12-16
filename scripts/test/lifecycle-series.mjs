// lifecycle-series.mjs - builds a throwaway sample vault holding one series with every Phase 2-7
// note type, committed to a new git repository. Used by validate.test.mjs. The notes are inline
// strings and are only ever written under the folder passed in, never into this vault.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HARNESS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const S = 'sample';
const DIR = `series/${S}`;
const MC = 'Arin Vale';
const HEROINE = 'Sera Quill';
const NPC = 'Old Bram';

const MC_DIR = `${DIR}/cast/${MC}/snapshots`;
const HEROINE_DIR = `${DIR}/cast/${HEROINE}/snapshots`;
const BASE = 'arin-vale_y0001d000_b01c000_baseline';
const BASE_R2 = `${BASE}_r2`;
const PLANNED = 'arin-vale_y0001d040_b01c012_planned';
const ACTUAL = 'arin-vale_y0001d045_b01c012_actual';
const HEROINE_BASE = 'sera-quill_y0001d000_b01c000_baseline';

/** Vault-relative paths of the MC's four snapshots. */
export const LIFECYCLE_SNAPSHOTS = Object.freeze({
  baseline: `${MC_DIR}/${BASE}.md`,
  baselineR2: `${MC_DIR}/${BASE_R2}.md`,
  planned: `${MC_DIR}/${PLANNED}.md`,
  actual: `${MC_DIR}/${ACTUAL}.md`,
});

function write(root, rel, text) {
  const abs = path.join(root, ...rel.split('/'));
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, text, 'utf8');
}

const link = (name) => `"[[${name}]]"`;
const links = (...names) => `[${names.map(link).join(', ')}]`;

/** Frontmatter from an object of ready-made YAML values, then an H1 and the body. */
function note(fields, title, body = '') {
  const yaml = Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join('\n');
  return `---\n${yaml}\n---\n# ${title}\n${body ? `\n${body}\n` : ''}`;
}

const typed = (type, extra, status = 'canon') => ({ type, status, schema_version: 1, series: S, ...extra });
const decision = (id, topic) => `${S}-${id}-${topic}`;
const D1 = decision('D-0001', 'composition');
const D2 = decision('D-0002', 'ladder');
const D3 = decision('D-0003', 'premise');

const sections = (parts) => Object.entries(parts).map(([h, text]) => `## ${h}\n\n${text}`).join('\n\n');
const table = (head, ...rows) => [head, head.map(() => '---'), ...rows].map((r) => `| ${r.join(' | ')} |`).join('\n');

function snapshot(character, stem, fields, parts) {
  return note(typed('snapshot', { character: link(character), ...fields }, fields.track === 'planned' ? 'proposed' : 'canon'),
    stem, sections({
      'Stat block': parts.stats,
      'Techniques / Skills': parts.skills,
      'Equipment / Treasures': parts.gear,
      Relationships: parts.relations,
      'Condition and goals (as of this point)': parts.condition,
      'Change notes': parts.change,
    }));
}

/** An in-world point: time, story position and tier. */
const point = (track, day, chapter, tier, realm) => ({
  track, t_year: 1, t_day: day, t_sort: 1000 + day, t_label: `"Day ${day}, Year 1"`,
  book: 1, chapter, story_sort: 1000 + chapter, precision: chapter === 0 ? 'book' : 'chapter',
  realm: `"${realm}"`, realm_tier: tier,
});

function writeSeries(root) {
  write(root, 'series/ACTIVE.md', `---\nactive: "${S}"\n---\n# Active series\n`);
  write(root, 'series/SERIES-INDEX.md', `# Series index\n\n- [[${DIR}/STATE|Sample]]\n`);

  write(root, `${DIR}/STATE.md`, note({
    ...typed('state', {}), display_name: '"Sample"', logline: '"A porter earns a class."', phase: 'outline',
    facets: '[progression.levels-classes, interface.system-ui, relationship.harem, skin.western-fantasy]',
    tone: 'cinematic', heat: 'sweet', heroine_pacing: 'steady', primary_axis: 'levels',
    gate_g1: 'in-progress', gate_g2: 'in-progress', gate_g3: 'not-started', gate_g4: 'in-progress',
    gate_g5: 'in-progress', gate_g6: 'in-progress', last_decision: 'D-0003', open_questions: 1, created: '2026-01-15',
  }, 'Sample: series state', sections({
    Composition: 'Tone: [[_studio/tones/cinematic|Cinematic]].',
    Established: [D1, D2, D3].map((d) => `- [[${d}]]: accepted`).join('\n'),
    'Open questions': `- [ ] OQ-01 Who founded the guild? (from [[${D3}]])`,
    'Parking lot': `See [[${DIR}/parking/PARKING|PARKING]].`,
    Overrides: 'None.',
    'Next step': 'Draft book 1.',
  })));
  write(root, `${DIR}/CLAUDE.md`, `# Sample notes\n\nState: [[${DIR}/STATE|STATE]]. Name decisions \`[[<slug>-D-0001-<topic>]]\`.\n`);
  write(root, `${DIR}/DASHBOARD.md`, `# Dashboard\n\n![[${DIR}/dashboard.base]]\n`);
  write(root, `${DIR}/dashboard.base`, 'views:\n  - type: table\n    name: Cast\n');
  write(root, `${DIR}/BANNED-NAMES.md`, '# Banned names\n\n- Kael\n');
  write(root, `${DIR}/parking/PARKING.md`, '# Parking lot\n\n- [[tournament-arc]]\n');
  write(root, `${DIR}/parking/tournament-arc.md`, note(
    typed('parking', { idea_kind: 'plot' }, 'idea'), 'Tournament arc', sections({ Idea: 'A guild trial in book 2.' })));
  write(root, `${DIR}/queries/as-of.md`, note(typed('query', { query_year: 1, query_track: 'canon' }, 'draft'), 'As-of',
    '## How to use\n\nEdit the query properties.\n\n```dataviewjs\nconst link = "[[" + dv.current().file.name + "]]";\n```'));

  write(root, `${DIR}/world/The Vale.md`, note(typed('world', { area: 'geography', faction: link('Porters Guild'), sources: links(D1) }),
    'The Vale', 'A river valley. See [[Tidewater Reckoning]], [[naming-vale]] and [[Gatewick]].'));
  write(root, `${DIR}/world/Tidewater Reckoning.md`, note(typed('world', { area: 'calendar' }), 'Tidewater Reckoning',
    [
      '```yaml pfs-calendar', 'epoch_label: "After the Flood"', 'year_zero: true', 'months:',
      '  - { name: "Thaw", days: 30 }', '  - { name: "Ember", days: 30 }',
      'label_format: "{day} {month}, Year {year} {epoch}"', '```',
    ].join('\n')));
  write(root, `${DIR}/world/naming-vale.md`, note(typed('world', { area: 'naming' }), 'Vale names',
    sections({ Phonology: 'Short vowels.', 'Name structure': 'Given name, then place name.', 'Example names': `[[${MC}]]`, Avoid: 'Apostrophes.' })));

  write(root, `${DIR}/system/Class System.md`, note(
    typed('system', { area: 'classes', progression_model: 'levels-classes', system_version: 1, sources: links(D2) }),
    'Class System', 'Numbers shown on the page: `stat_str`. Rungs: [[Unclassed]] and [[Initiate]].'));
  for (const [name, tier] of [['Unclassed', 0], ['Initiate', 1]]) {
    write(root, `${DIR}/system/${name}.md`, note(
      typed('realm', { progression_model: 'levels-classes', realm: `"${name}"`, realm_tier: tier, system_version: 1 }),
      name, 'Part of [[Class System]].'));
  }
  write(root, `${DIR}/system/Load Bearing.md`, note(
    typed('technique', { technique_kind: 'body', grade: '"Common"', grade_tier: 1, realm_tier: 0, faction: link('Porters Guild') }),
    'Load Bearing', 'Learned in [[Gatewick]].'));
  write(root, `${DIR}/world/Porters Guild.md`, note(typed('faction', { faction_kind: 'guild', realm_tier: 1 }),
    'Porters Guild', `Seat: [[Gatewick]]. Teaches [[Load Bearing]]. Issues the [[Guild Token]]. Run by [[${NPC}]].`));
  write(root, `${DIR}/world/Gatewick.md`, note(
    typed('location', { location_kind: 'city', faction: link('Porters Guild'), realm_tier: 0 }), 'Gatewick', 'The gate town of [[The Vale]].'));
  write(root, `${DIR}/world/Guild Token.md`, note(
    typed('item', { item_kind: 'equipment', grade: '"Common"', grade_tier: 1, faction: link('Porters Guild') }),
    'Guild Token', 'A brass pass. See [[Sworn Carry]].'));
  write(root, `${DIR}/world/Sworn Carry.md`, note(typed('glossary', { area: 'culture' }), 'Sworn Carry',
    'A porter\'s oath, used in the [[Porters Guild]].'));

  write(root, `${DIR}/cast/${MC}/${MC}.md`, note({
    ...typed('character', {}), role: 'mc', sheet_detail: 'full', display_name: `"${MC}"`, species: 'human',
    faction: link('Porters Guild'), progression_model: 'levels-classes', realm: '"Initiate"', realm_tier: 1, level: 4,
    stat_str: 11, t_year: 1, t_day: 45, t_sort: 1045, t_label: '"Day 45, Year 1"', allies: links(HEROINE, NPC),
    as_of: link(ACTUAL), sources: links(D3),
  }, MC, sections({ 'Snapshot history': [BASE, BASE_R2, PLANNED, ACTUAL].map((s) => `- [[${s}]]`).join('\n') })));

  write(root, `${DIR}/cast/${HEROINE}/${HEROINE}.md`, note({
    ...typed('character', {}), role: 'heroine', sheet_detail: 'full', display_name: `"${HEROINE}"`, species: 'human',
    faction: link('Porters Guild'), progression_model: 'levels-classes', realm: '"Unclassed"', realm_tier: 0,
    t_year: 1, t_day: 0, t_sort: 1000, t_label: '"Day 0, Year 1"', allies: links(MC), as_of: link(HEROINE_BASE),
  }, HEROINE, sections({ 'Snapshot history': `- [[${HEROINE_BASE}]]` })));
  write(root, `${DIR}/cast/${NPC}/${NPC}.md`, note({
    ...typed('character', {}), role: 'supporting', sheet_detail: 'line', realm: '"Initiate"', realm_tier: 1, t_sort: 1000,
  }, NPC, 'Guildmaster of the [[Porters Guild]].'));
  write(root, `${DIR}/heroines/sera-quill-heroine.md`, note({
    ...typed('heroine', {}), character: link(HEROINE), faction: link('Porters Guild'), archetype: '"dry wit"',
    book: 1, chapter: 3, story_sort: 1003, bond_at_1: 1003, bond_arc_2: '"Night haul"',
  }, HEROINE, sections({ Concept: '- Age: 24', 'Faction tie': 'Keeps the guild ledger.' })));

  write(root, `${HEROINE_DIR}/${HEROINE_BASE}.md`, snapshot(HEROINE, HEROINE_BASE, point('baseline', 0, 0, 0, 'Unclassed'), {
    stats: table(['Quality', 'Value'], ['Class', 'None']), skills: 'None with a class.', gear: 'None recorded.',
    relations: 'None yet.', condition: 'Keeps the guild ledger.', change: 'First record.',
  }));

  write(root, `${DIR}/story/${S}-premise.md`, note(typed('premise', { characters: links(MC, HEROINE), sources: links(D3) }),
    'Premise', sections({ Premise: `[[${MC}]] carries for others until a class takes him.`, 'Fault lines and exploits': '[[Porters Guild]] (written).' })));
  write(root, `${DIR}/plans/${S}-series-outline.md`, note(typed('outline', { outline_level: 'series', characters: links(MC) }),
    'Series outline', sections({
      Premise: `[[${S}-premise]]`,
      'Power curve': [
        '```yaml pfs-power-curve', 'ceiling_tier: 1', 'books:', '  - book: 1', '    entry_tier: 0', '    exit_tier: 1',
        '    sideways: ["allies"]', '    threat: "The toll captain"', '    threat_tier: 1', 'resets: []', '```',
      ].join('\n'),
      Books: `[[${S}-b01-outline]]`,
    })));
  write(root, `${DIR}/plans/${S}-b01-outline.md`, note(
    typed('outline', { outline_level: 'book', book: 1, chapter: 0, story_sort: 1000, characters: links(MC, HEROINE) }),
    'Book 1', sections({
      Premise: `Follows [[${S}-series-outline]].`,
      'Progression milestones': [
        '```yaml pfs-milestones', 'book: 1', 'milestones:', `  - character: "${MC}"`, '    kind: breakthrough',
        '    t_year: 1', '    t_day: 40', '    chapter: 12', '    precision: chapter', '    realm: "Initiate"',
        '    realm_tier: 1', '    change: "takes a class"', '    mark: new', '```',
      ].join('\n'),
      Conflicts: [
        '```yaml pfs-conflicts', 'book: 1', 'conflicts:', '  - name: "The toll"', '    resolved_by: power',
        '  - name: "The ledger"', '    resolved_by: knowledge', '```',
      ].join('\n'),
      Continuity: 'Audit 2026-01-15: No findings',
    })));

  for (const [name, id, area] of [[D1, 'D-0001', 'composition'], [D2, 'D-0002', 'ladder'], [D3, 'D-0003', 'premise']]) {
    write(root, `${DIR}/decisions/${name}.md`, note(
      typed('decision', { decision_id: id, outcome: 'accepted', session_date: '2026-01-15', area, session: link('2026-01-15-brainstorm-porter-premise'),
        ...(id === 'D-0003' ? { affects: links(`${S}-premise`, 'sera-quill-heroine') } : {}) }),
      `${id}: ${area}`, sections({ Proposal: 'As proposed.', Decision: 'Accepted.' })));
  }
  write(root, `${DIR}/sessions/2026-01-15-brainstorm-porter-premise.md`, note(
    typed('session', { mode: 'brainstorm', session_date: '2026-01-15', decisions: links(D1, D2, D3) }, 'draft'),
    'Porter premise', sections({ Goal: 'Find the premise.', Proposals: `### P1: A porter earns a class\nRuling: accepted -> [[${D3}]]` })));
}

/** The MC's snapshots written after the first commit: a correction, the plan, and what happened. */
function writeLaterSnapshots(root) {
  const baselineParts = {
    stats: table(['Quality', 'Value', 'Notes'], ['Class', 'None', 'Tier 0']),
    skills: table(['Technique', 'Grade', 'Mastery'], ['Load Bearing', 'Common', 'Practised']),
    gear: table(['Item', 'Grade'], ['Porter frame', 'Common']),
    relations: `Knows [[${NPC}]].`,
    condition: 'Carrying for wages.',
    change: 'Correction: adds the porter frame.',
  };
  write(root, `${MC_DIR}/${BASE_R2}.md`, snapshot(MC, BASE_R2,
    { ...point('baseline', 0, 0, 0, 'Unclassed'), level: 1, stat_str: 8, allies: links(NPC), revision: 2, supersedes: link(BASE) },
    baselineParts));
  write(root, `${MC_DIR}/${PLANNED}.md`, snapshot(MC, PLANNED,
    { ...point('planned', 40, 12, 1, 'Initiate'), level: 5, stat_str: 12, allies: links(NPC, HEROINE) },
    {
      stats: table(['Quality', 'Value', 'Notes'], ['Class', 'Bearer', 'Tier 1']),
      skills: table(['Technique', 'Grade', 'Mastery'], ['Load Bearing', 'Common', 'Skilled'], ['Shield Carry', 'Common', 'New']),
      gear: table(['Item', 'Grade'], ['Porter frame', 'Common'], ['Guild Token', 'Common']),
      relations: `Knows [[${NPC}]]. Trusts [[${HEROINE}]].`,
      condition: 'Takes a class during the toll fight.',
      change: 'Planned breakthrough.',
    }));
  write(root, `${MC_DIR}/${ACTUAL}.md`, snapshot(MC, ACTUAL,
    { ...point('actual', 45, 12, 1, 'Initiate'), level: 4, stat_str: 11, allies: links(NPC, HEROINE), realizes: link(PLANNED) },
    {
      stats: table(['Quality', 'Value', 'Notes'], ['Class', 'Bearer', 'Tier 1']),
      skills: table(['Technique', 'Grade', 'Mastery'], ['Load Bearing', 'Common', 'Skilled']),
      gear: table(['Item', 'Grade'], ['Porter frame', 'Common'], ['Guild Token', 'Common']),
      relations: `Knows [[${NPC}]]. Owes [[${HEROINE}]] a favour.`,
      condition: 'Classed, and short of rest.',
      change: 'As drafted: one level lower and no second skill.',
    }));
}

function git(root, ...args) {
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false',
    '-c', 'core.autocrlf=false', ...args], { cwd: root, stdio: 'pipe' });
}

/** Write the sample vault into `root` (an empty folder) and commit it in two steps. */
export function buildLifecycleVault(root) {
  git(root, 'init', '-q');
  fs.cpSync(path.join(HARNESS, '_studio'), path.join(root, '_studio'), { recursive: true });
  fs.mkdirSync(path.join(root, '.obsidian'), { recursive: true });
  fs.copyFileSync(path.join(HARNESS, '.obsidian', 'types.json'), path.join(root, '.obsidian', 'types.json'));

  writeSeries(root);
  write(root, `${MC_DIR}/${BASE}.md`, snapshot(MC, BASE, { ...point('baseline', 0, 0, 0, 'Unclassed'), level: 1, stat_str: 8, allies: links(NPC) }, {
    stats: table(['Quality', 'Value', 'Notes'], ['Class', 'None', 'Tier 0']),
    skills: table(['Technique', 'Grade', 'Mastery'], ['Load Bearing', 'Common', 'Practised']),
    gear: 'None recorded.', relations: `Knows [[${NPC}]].`, condition: 'Carrying for wages.', change: 'First record.',
  }));
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'canon: sample series');
  writeLaterSnapshots(root);
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'canon: sample snapshots');
}

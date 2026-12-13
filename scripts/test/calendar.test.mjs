import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseCalendar, toSort, fromSort, formatLabel } from '../lib/calendar.mjs';

// Inline fixtures only (never .md files in the repo).
const BLOCK = [
  '```yaml pfs-calendar',
  'epoch_label: "After the Drowning"',
  'months:',
  '  - { name: "Thaw", days: 30 }',
  '  - { name: "Festival of Lanterns", days: 5, kind: intercalary }',
  '  - { name: "Ember", days: 30 }',
  'label_format: "{day} {month}, Year {year} {epoch}"',
  '```',
].join('\n');

const BODY = `# Reckoning of Tides\n\nThe tide calendar.\n\n${BLOCK}\n\nMore prose.\n`;
const cal = parseCalendar(BODY);

const block = (inner) => '# Cal\n\n```yaml pfs-calendar\n' + inner + '\n```\n';

describe('parseCalendar', () => {
  it('parses the block', () => {
    assert.equal(cal.epochLabel, 'After the Drowning');
    assert.equal(cal.yearZero, true);
    assert.equal(cal.months.length, 3);
    assert.equal(cal.months[1].name, 'Festival of Lanterns');
    assert.equal(cal.months[1].kind, 'intercalary');
    assert.equal(cal.labelFormat, '{day} {month}, Year {year} {epoch}');
    assert.equal(cal.dayUnit, 'day');
    assert.equal(cal.yearLength, 65);
  });

  it('tolerates CRLF', () => {
    assert.equal(parseCalendar(BODY.replace(/\n/g, '\r\n')).yearLength, 65);
  });

  it('applies defaults', () => {
    const c = parseCalendar(block('months:\n  - { name: "One", days: 10 }'));
    assert.equal(c.labelFormat, '{day} {month}, Year {year}');
    assert.equal(c.yearZero, true);
    assert.equal(c.dayUnit, 'day');
    assert.equal(c.epochLabel, '');
  });

  it('throws without a block', () => {
    assert.throws(() => parseCalendar('# nothing\n'), /no pfs-calendar block/);
  });

  it('rejects a year over 1000 days', () => {
    assert.throws(
      () => parseCalendar(block('months:\n  - { name: "A", days: 1000 }\n  - { name: "B", days: 1 }')),
      /calendar year has 1001 days; at most 1000 allowed/,
    );
    assert.equal(parseCalendar(block('months:\n  - { name: "A", days: 1000 }')).yearLength, 1000);
  });

  it('rejects bad months', () => {
    assert.throws(() => parseCalendar(block('months:\n  - { days: 3 }')), /name/);
    assert.throws(() => parseCalendar(block('months:\n  - { name: "A", days: 0 }')), /days/);
    assert.throws(() => parseCalendar(block('months:\n  - { name: "A", days: 2.5 }')), /days/);
    assert.throws(() => parseCalendar(block('months: []')), /month/);
  });
});

describe('toSort', () => {
  it('converts a date', () => {
    assert.deepEqual(toSort(cal, { year: 3, month: 'Ember', day: 1 }), {
      t_year: 3, t_day: 35, t_sort: 3035, t_label: '1 Ember, Year 3 After the Drowning',
    });
  });

  it('matches month by name case-insensitively or by number', () => {
    assert.equal(toSort(cal, { year: 3, month: 'ember', day: 1 }).t_sort, 3035);
    assert.equal(toSort(cal, { year: 3, month: 3, day: 1 }).t_sort, 3035);
  });

  it('handles negative years monotonically', () => {
    const r = toSort(cal, { year: -12, month: 1, day: 1 });
    assert.equal(r.t_sort, -12000);
    assert.equal(r.t_day, 0);
    assert.ok(toSort(cal, { year: -1, month: 'Ember', day: 30 }).t_sort < toSort(cal, { year: 0, month: 'Thaw', day: 1 }).t_sort);
  });

  it('rejects bad input', () => {
    assert.throws(() => toSort(cal, { year: 3, month: 'Frost', day: 1 }), /unknown month: Frost/);
    assert.throws(() => toSort(cal, { year: 3, month: 'Thaw', day: 31 }), /day 31 out of range for Thaw \(1-30\)/);
    assert.throws(() => toSort(cal, { year: 1.5, month: 'Thaw', day: 1 }), /year must be an integer/);
    assert.throws(() => toSort(cal, { year: 3, month: 9, day: 1 }), /unknown month: 9/);
  });

  it('rejects year 0 when the calendar has none', () => {
    const c = parseCalendar(block('year_zero: false\nmonths:\n  - { name: "A", days: 10 }'));
    assert.throws(() => toSort(c, { year: 0, month: 'A', day: 1 }), /this calendar has no year 0/);
    assert.equal(toSort(c, { year: -1, month: 'A', day: 1 }).t_sort, -1000);
  });
});

describe('fromSort', () => {
  it('converts back', () => {
    assert.deepEqual(fromSort(cal, 3035), {
      t_year: 3, t_day: 35, month: 'Ember', day: 1, t_label: '1 Ember, Year 3 After the Drowning',
    });
  });

  it('handles negative sort keys', () => {
    const r = fromSort(cal, -12000);
    assert.equal(r.t_year, -12);
    assert.equal(r.month, 'Thaw');
    assert.equal(r.day, 1);
  });

  it('rejects t_day past the end of the year', () => {
    assert.throws(() => fromSort(cal, 3070), /t_day 70 is past the end of the year \(65 days\)/);
  });

  it('round-trips every day of the year', () => {
    for (const m of cal.months) {
      for (let d = 1; d <= m.days; d++) {
        const back = fromSort(cal, toSort(cal, { year: 7, month: m.name, day: d }).t_sort);
        assert.equal(back.month, m.name);
        assert.equal(back.day, d);
        assert.equal(back.t_year, 7);
      }
    }
  });
});

describe('formatLabel', () => {
  it('trims trailing space when epoch is empty', () => {
    const c = parseCalendar(block('months:\n  - { name: "A", days: 10 }\nlabel_format: "{day} {month}, Year {year} {epoch}"'));
    assert.equal(formatLabel(c, { year: 2, month: 'A', day: 4 }), '4 A, Year 2');
  });
});

// CLI
function tmpVault(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pfs-cal-'));
  for (const [rel, content] of Object.entries(files)) {
    const p = path.join(dir, ...rel.split('/'));
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, content);
  }
  return dir;
}
const note = (fm, body) => '---\n' + fm + '\n---\n' + body;
const CAL_NOTE = note('type: world\narea: calendar\nstatus: canon\nschema_version: 1', BODY);
const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'canon-query.mjs');
const run = (root, ...args) => spawnSync(process.execPath, [CLI, ...args, '--root', root], { encoding: 'utf8' });

describe('canon-query date', () => {
  const vault = tmpVault({
    'series/demo/STATE.md': note('type: state\nstatus: canon', '# State\n'),
    'series/demo/world/Reckoning of Tides.md': CAL_NOTE,
    'series/demo/world/Coast.md': note('type: world\narea: geography\nstatus: canon', '# Coast\n'),
  });

  it('converts a date', () => {
    const r = run(vault, 'date', '--series', 'demo', '--year', '3', '--month', 'Ember', '--day', '1');
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), 't_year=3 t_day=35 t_sort=3035 t_label="1 Ember, Year 3 After the Drowning"');
  });

  it('converts a sort key back', () => {
    const r = run(vault, 'date', '--series', 'demo', '--t-sort', '3035');
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), 't_year=3 t_day=35 t_sort=3035 month="Ember" day=1 t_label="1 Ember, Year 3 After the Drowning"');
  });

  it('accepts negative years in --year=-12 form', () => {
    const r = run(vault, 'date', '--series', 'demo', '--year=-12', '--month', '1', '--day', '1');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /t_sort=-12000/);
    const back = run(vault, 'date', '--series', 'demo', '--t-sort=-12000');
    assert.equal(back.status, 0, back.stderr);
    assert.match(back.stdout, /month="Thaw" day=1/);
  });

  it('reads --calendar from a draft note without a status check', () => {
    const v = tmpVault({
      'series/demo/STATE.md': note('type: state\nstatus: canon', '# State\n'),
      'series/demo/sessions/2026-12-12-worldbuild-calendar.md': note('type: session\nstatus: draft', BODY),
    });
    const r = run(v, 'date', '--series', 'demo', '--calendar', 'series/demo/sessions/2026-12-12-worldbuild-calendar.md',
      '--year', '3', '--month', 'Ember', '--day', '1');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /t_sort=3035/);
  });

  it('fails without a canon calendar note', () => {
    const v = tmpVault({
      'series/demo/STATE.md': note('type: state\nstatus: canon', '# State\n'),
      'series/demo/world/Draft Cal.md': note('type: world\narea: calendar\nstatus: draft', BODY),
    });
    const r = run(v, 'date', '--series', 'demo', '--t-sort', '3035');
    assert.equal(r.status, 2);
    assert.match(r.stderr, /no canon calendar note/);
  });

  it('fails with two canon calendar notes, listing both', () => {
    const v = tmpVault({
      'series/demo/world/Cal A.md': CAL_NOTE,
      'series/demo/world/Cal B.md': CAL_NOTE,
    });
    const r = run(v, 'date', '--series', 'demo', '--t-sort', '3035');
    assert.equal(r.status, 2);
    assert.match(r.stderr, /Cal A\.md/);
    assert.match(r.stderr, /Cal B\.md/);
  });

  it('fails on missing --day and on bad dates', () => {
    assert.equal(run(vault, 'date', '--series', 'demo', '--year', '3', '--month', 'Ember').status, 2);
    const r = run(vault, 'date', '--series', 'demo', '--year', '3', '--month', 'Frost', '--day', '1');
    assert.equal(r.status, 2);
    assert.match(r.stderr, /unknown month: Frost/);
    assert.equal(run(vault, 'date', '--series', 'demo', '--t-sort', '3070').status, 2);
  });
});

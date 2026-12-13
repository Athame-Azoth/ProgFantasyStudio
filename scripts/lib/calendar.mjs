// In-world calendar converter (pure; no file system access).
// Reads the fenced ```yaml pfs-calendar block of a calendar `world` note and converts
// dates to the integer ordering fields (t_year, t_day, t_sort = t_year * 1000 + t_day) and back.
// Used by `canon-query.mjs date`. Claude never computes t_sort in its head.
import { parse } from 'yaml';
import { extractBlock } from './schemas.mjs';

const MAX_YEAR_DAYS = 1000; // t_day is 0..999
const DEFAULT_LABEL = '{day} {month}, Year {year}';

const isInt = (v) => Number.isInteger(v);

/** Parse the pfs-calendar block of a note body. Throws on any problem. */
export function parseCalendar(text) {
  const raw = extractBlock(text, 'pfs-calendar');
  if (raw === null) throw new Error('no pfs-calendar block');
  let doc;
  try {
    doc = parse(raw);
  } catch (err) {
    throw new Error(`pfs-calendar block is not valid YAML: ${err.message}`);
  }
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) throw new Error('pfs-calendar block must be a mapping');
  if (!Array.isArray(doc.months) || doc.months.length === 0) throw new Error('pfs-calendar needs a non-empty months list');
  const months = doc.months.map((m, i) => {
    if (!m || typeof m !== 'object' || typeof m.name !== 'string' || m.name.trim() === '') {
      throw new Error(`month ${i + 1} needs a string name`);
    }
    if (!isInt(m.days) || m.days < 1) throw new Error(`month ${m.name}: days must be an integer >= 1`);
    return { name: m.name.trim(), days: m.days, kind: typeof m.kind === 'string' ? m.kind : 'month' };
  });
  const yearLength = months.reduce((n, m) => n + m.days, 0);
  if (yearLength > MAX_YEAR_DAYS) {
    throw new Error(`calendar year has ${yearLength} days; at most ${MAX_YEAR_DAYS} allowed`);
  }
  return {
    epochLabel: typeof doc.epoch_label === 'string' ? doc.epoch_label : '',
    yearZero: doc.year_zero === false ? false : true,
    months,
    labelFormat: typeof doc.label_format === 'string' ? doc.label_format : DEFAULT_LABEL,
    dayUnit: typeof doc.day_unit === 'string' ? doc.day_unit : 'day',
    yearLength,
  };
}

function monthIndex(cal, month) {
  if (typeof month === 'number' || /^\d+$/.test(String(month))) {
    const n = Number(month);
    if (isInt(n) && n >= 1 && n <= cal.months.length) return n - 1;
    throw new Error(`unknown month: ${month}`);
  }
  const key = String(month).trim().toLowerCase();
  const i = cal.months.findIndex((m) => m.name.toLowerCase() === key);
  if (i < 0) throw new Error(`unknown month: ${month}`);
  return i;
}

function checkYear(cal, year) {
  if (!isInt(year)) throw new Error('year must be an integer');
  if (year === 0 && !cal.yearZero) throw new Error('this calendar has no year 0');
}

/** Readable label for a date. `month` may be a name or a 1-based number. */
export function formatLabel(cal, { year, month, day }) {
  const name = cal.months[monthIndex(cal, month)].name;
  return cal.labelFormat
    .replaceAll('{day}', String(day))
    .replaceAll('{month}', name)
    .replaceAll('{year}', String(year))
    .replaceAll('{epoch}', cal.epochLabel)
    .replace(/\s+$/, '');
}

/** Date -> { t_year, t_day, t_sort, t_label }. */
export function toSort(cal, { year, month, day }) {
  checkYear(cal, year);
  const i = monthIndex(cal, month);
  const m = cal.months[i];
  if (!isInt(day) || day < 1 || day > m.days) throw new Error(`day ${day} out of range for ${m.name} (1-${m.days})`);
  let t_day = day - 1;
  for (let k = 0; k < i; k++) t_day += cal.months[k].days;
  return { t_year: year, t_day, t_sort: year * 1000 + t_day, t_label: formatLabel(cal, { year, month: i + 1, day }) };
}

/** t_sort -> { t_year, t_day, month, day, t_label }. */
export function fromSort(cal, tSort) {
  if (!isInt(tSort)) throw new Error('t_sort must be an integer');
  const t_year = Math.floor(tSort / 1000);
  const t_day = tSort - t_year * 1000;
  checkYear(cal, t_year);
  if (t_day >= cal.yearLength) throw new Error(`t_day ${t_day} is past the end of the year (${cal.yearLength} days)`);
  let rest = t_day;
  let i = 0;
  while (rest >= cal.months[i].days) {
    rest -= cal.months[i].days;
    i++;
  }
  const day = rest + 1;
  return { t_year, t_day, month: cal.months[i].name, day, t_label: formatLabel(cal, { year: t_year, month: i + 1, day }) };
}

#!/usr/bin/env node
// pacing.mjs - read-only progression pacing report (TLS-03, PLN-04). Never writes files.
//   node scripts/pacing.mjs [--series <slug>] [--book N] [--draft <vault-rel path>] [--json] [--root <dir>]
// Without --series the active series (series/ACTIVE.md) is used.
// --draft reads pfs-power-curve, pfs-conflicts and pfs-milestones blocks from a note (usually a session)
// and reports as if they were canon, before anything is written.
// Text mode prints BOOK / BREAKTHROUGH / MIX / flag / WARN / PACING lines;
// --json prints { series, books, breakthroughs, mix, flags, warnings }.
// Flags are advisory: exit 0 with or without them, 2 on usage errors.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { SLUG_RE, readActive } from './lib/canon.mjs';
import { loadCast } from './lib/cast.mjs';
import { loadPlans, applyDraftMilestones, pacingReport, formatPacing } from './lib/pacing.mjs';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function fail(msg) {
  process.stderr.write(`pacing: ${msg}\n`);
  process.exit(2);
}

let values;
try {
  ({ values } = parseArgs({
    allowPositionals: false,
    options: {
      series: { type: 'string' },
      book: { type: 'string' },
      draft: { type: 'string' },
      json: { type: 'boolean', default: false },
      root: { type: 'string' },
    },
  }));
} catch (err) {
  fail(err.message);
}

const root = values.root ? path.resolve(values.root) : DEFAULT_ROOT;

const statOf = (rel) => {
  try {
    return fs.statSync(path.resolve(root, rel));
  } catch {
    return null;
  }
};

let book = null;
if (values.book !== undefined) {
  book = Number(values.book);
  if (!/^\d+$/.test(values.book) || book < 1) fail(`bad --book value: ${values.book} (use an integer >= 1)`);
}

let slug = values.series;
if (slug === undefined) {
  slug = readActive(root).slug;
  if (!slug) {
    console.log('No active series.');
    process.exit(0);
  }
}
if (!SLUG_RE.test(slug)) fail(`bad series slug: ${slug}`);
if (!statOf(`series/${slug}`)?.isDirectory()) fail(`series folder not found: series/${slug}`);
if (values.draft !== undefined && !statOf(values.draft)?.isFile()) fail(`draft file not found: ${values.draft}`);

const plans = loadPlans(root, slug, { draft: values.draft });
const cast = loadCast(root, slug);
const applied = applyDraftMilestones(cast.snapshots, plans.milestones, cast.characters);
const report = pacingReport({
  curve: plans.curve,
  conflicts: plans.conflicts,
  characters: cast.characters,
  snapshots: applied.snapshots,
  realmTop: plans.realmTop,
  book,
});
report.warnings = [...plans.warnings, ...applied.warnings, ...report.warnings];

if (values.json) {
  console.log(JSON.stringify({ series: slug, ...report }, null, 2));
} else {
  for (const line of formatPacing(report)) console.log(line);
}

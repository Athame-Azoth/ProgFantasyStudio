#!/usr/bin/env node
// snapshot-diff.mjs - read-only comparison of two character snapshots (TLS-02). Never writes files.
//   node scripts/snapshot-diff.mjs <snapA> <snapB> [--series <slug>] [--json] [--root <dir>]
// <snapA> and <snapB> are file paths (relative to the current folder or the root) or snapshot
// basenames under series/<slug>/cast/*/snapshots/. Without --series the active series is used.
// Text mode prints FROM / TO / AXES / PROGRESSION / STATS / ABILITIES / EQUIPMENT / RELATIONSHIPS /
// OTHER / WARN / DIFF lines; --json prints { from, to, sameCharacter, axes, progression, stats,
// abilities, equipment, relationships, sections, warnings }.
// Exit 0 with or without differences, 2 on usage or missing-snapshot errors.

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { SLUG_RE } from './lib/canon.mjs';
import { resolveSnapshot, diffSnapshots, formatSnapshotDiff } from './lib/snapshot-diff.mjs';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function fail(msg) {
  process.stderr.write(`snapshot-diff: ${msg}\n`);
  process.exit(2);
}

let values;
let positionals;
try {
  ({ values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      series: { type: 'string' },
      json: { type: 'boolean', default: false },
      root: { type: 'string' },
    },
  }));
} catch (err) {
  fail(err.message);
}

if (positionals.length !== 2) fail(`expected two snapshots, got ${positionals.length} (usage: snapshot-diff <snapA> <snapB>)`);
if (values.series !== undefined && !SLUG_RE.test(values.series)) fail(`bad series slug: ${values.series}`);

const root = values.root ? path.resolve(values.root) : DEFAULT_ROOT;
const [from, to] = positionals.map((ref) => {
  const { snapshot, error } = resolveSnapshot(ref, { root, series: values.series });
  if (error) fail(error);
  return snapshot;
});

const diff = diffSnapshots(from, to);

if (values.json) {
  console.log(JSON.stringify(diff, null, 2));
} else {
  for (const line of formatSnapshotDiff(diff)) console.log(line);
}

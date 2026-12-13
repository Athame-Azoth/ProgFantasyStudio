#!/usr/bin/env node
// readiness.mjs - read-only readiness rollup per gate (TLS-04). Never writes files.
//   node scripts/readiness.mjs [--series <slug>] [--gate G1,G2,G3,G4,G5,G6] [--stages] [--json] [--root <dir>]
// Gates default to G1-G6; --gate narrows or widens the set.
// Without --series the active series (series/ACTIVE.md) is used.
// Text mode prints the gate report (COVERED / WAIVED / MISSING / STRAY / READY / WARN lines);
// --stages prints STAGE and NEXT lines instead. --json prints { series, gates, stray, warnings[, stages] }.
// Only `status: canon` notes outside sessions/, decisions/, parking/ and STATE.md count as coverage.
// Exit 0 on success, 2 on usage errors.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { SLUG_RE, readNote, readActive } from './lib/canon.mjs';
import { parseFacetList } from './lib/facets.mjs';
import { loadGateItems, collectCoverage, rollup, stageProgress, formatReport, formatStages } from './lib/readiness.mjs';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GATE_ARG_RE = /^G[1-6](,G[1-6])*$/;

function fail(msg) {
  process.stderr.write(`readiness: ${msg}\n`);
  process.exit(2);
}

let values;
try {
  ({ values } = parseArgs({
    allowPositionals: false,
    options: {
      series: { type: 'string' },
      gate: { type: 'string' },
      stages: { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
      root: { type: 'string' },
    },
  }));
} catch (err) {
  fail(err.message);
}

const root = values.root ? path.resolve(values.root) : DEFAULT_ROOT;
const absOf = (rel) => path.join(root, ...rel.split('/'));

let gates = ['G1', 'G2', 'G3', 'G4', 'G5', 'G6'];
if (values.gate !== undefined) {
  if (!GATE_ARG_RE.test(values.gate)) fail(`bad --gate value: ${values.gate} (use G1-G6, comma-separated)`);
  gates = [...new Set(values.gate.split(','))];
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
let isDir = false;
try {
  isDir = fs.statSync(absOf(`series/${slug}`)).isDirectory();
} catch {
  isDir = false;
}
if (!isDir) fail(`series folder not found: series/${slug}`);

let stateFm = {};
try {
  stateFm = readNote(fs.readFileSync(absOf(`series/${slug}/STATE.md`), 'utf8')).fm;
} catch {
  stateFm = {};
}
const facets = parseFacetList(stateFm.facets);
const waived = parseFacetList(stateFm.gate_waived);

const { items, warnings } = loadGateItems(root, facets);
const { coverage, malformed } = collectCoverage(root, slug);
const result = rollup({ items, coverage, malformed, waived, stateFm, gates });
const stages = values.stages ? stageProgress({ items, coverage, waived }) : undefined;

if (values.json) {
  const out = { series: slug, gates: result.gates, stray: result.stray, warnings };
  if (stages) out.stages = stages;
  console.log(JSON.stringify(out, null, 2));
} else if (stages) {
  for (const line of formatStages(stages)) console.log(line);
} else {
  for (const line of formatReport({ ...result, warnings })) console.log(line);
}

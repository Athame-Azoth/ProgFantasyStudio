#!/usr/bin/env node
// validate.mjs - read-only whole-vault integrity report (TLS-01). Never writes files.
//   node scripts/validate.mjs [--series <slug>] [--only <check,check>] [--skip-git] [--strict] [--json] [--root <dir>]
// Checks: schema, duplicates, links, orphans, as-of, immutability, purity, templates.
// Without --series every series is checked.
// Text mode prints one line per finding and warning, then OK or FAIL with the counts;
// --json prints { ok, series, findings, warnings, counts }.
// Exit 0 when clean, 1 on any finding (or any warning under --strict), 2 on usage or unexpected errors.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { SLUG_RE } from './lib/canon.mjs';
import { CHECKS, validateVault, formatValidation } from './lib/validate.mjs';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function fail(msg) {
  process.stderr.write(`validate: ${msg}\n`);
  process.exit(2);
}

let values;
try {
  ({ values } = parseArgs({
    allowPositionals: false,
    options: {
      series: { type: 'string' },
      only: { type: 'string' },
      'skip-git': { type: 'boolean', default: false },
      strict: { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
      root: { type: 'string' },
    },
  }));
} catch (err) {
  fail(err.message);
}

const root = values.root ? path.resolve(values.root) : DEFAULT_ROOT;
const isDir = (p) => fs.statSync(p, { throwIfNoEntry: false })?.isDirectory() === true;
if (!isDir(root)) fail(`root folder not found: ${root}`);

const slug = values.series;
if (slug !== undefined) {
  if (!SLUG_RE.test(slug)) fail(`bad series slug: ${slug}`);
  if (!isDir(path.join(root, 'series', slug))) fail(`series folder not found: series/${slug}`);
}

let only;
if (values.only !== undefined) {
  only = values.only.split(',').map((s) => s.trim()).filter(Boolean);
  if (!only.length) fail(`--only needs at least one check (known: ${CHECKS.join(', ')})`);
}

let report;
try {
  report = validateVault(root, { series: slug, only, skipGit: values['skip-git'] });
} catch (err) {
  fail(err.message); // an unknown check name, or a failure that must not read as findings
}

if (values.json) {
  const { ok, findings, warnings, counts } = report;
  console.log(JSON.stringify({ ok, series: slug ?? null, findings, warnings, counts }, null, 2));
} else {
  for (const line of formatValidation(report)) console.log(line);
}
// Not process.exit: a large report piped to another process must be flushed first.
process.exitCode = report.findings.length || (values.strict && report.warnings.length) ? 1 : 0;

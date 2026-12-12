#!/usr/bin/env node
// Templater safety probe (RESEARCH Pitfall 6).
// Requires Obsidian running on this vault. Writes two probe notes into
// series/_probe/, hashes them, waits, re-hashes, and always deletes them.
// Exit 0: both unchanged. Exit 1: a file changed. Exit 2: Obsidian not running.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PROBE_DIR = join(ROOT, 'series', '_probe');
const WAIT_MS = 8000;

function obsidianRunning() {
  if (process.platform !== 'win32') return false;
  try {
    const out = execFileSync('tasklist', ['/FI', 'IMAGENAME eq Obsidian.exe'], {
      encoding: 'utf8',
    });
    return /obsidian\.exe/i.test(out);
  } catch {
    return false;
  }
}

function sha256(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  if (!obsidianRunning()) {
    console.error('Obsidian is not running');
    return 2;
  }

  // Built at runtime so this file never contains the Templater opener.
  const tplExpr = '<' + '%' + ' tp.date.now() ' + '%' + '>';
  const frontmatter = [
    '---',
    'type: session',
    'status: draft',
    'schema_version: 1',
    'series: probe',
    'mode: other',
    'session_date: 2026-01-01',
    '---',
    '',
  ].join('\n');

  const files = {
    'probe-literal.md': `${frontmatter}# Probe\n\nLiteral: \`${tplExpr}\`\n`,
    'probe-stub.md': frontmatter,
  };

  let allUnchanged = true;
  try {
    mkdirSync(PROBE_DIR, { recursive: true });
    const before = {};
    for (const [name, content] of Object.entries(files)) {
      const p = join(PROBE_DIR, name);
      writeFileSync(p, content, 'utf8');
      before[name] = sha256(p);
    }
    await sleep(WAIT_MS);
    for (const name of Object.keys(files)) {
      const p = join(PROBE_DIR, name);
      let after;
      try {
        after = sha256(p);
      } catch {
        after = 'missing';
      }
      if (after === before[name]) {
        console.log(`UNCHANGED ${name}`);
      } else {
        console.log(`CHANGED ${name}`);
        allUnchanged = false;
      }
    }
  } finally {
    rmSync(PROBE_DIR, { recursive: true, force: true });
  }
  return allUnchanged ? 0 : 1;
}

main().then(
  (code) => process.exit(code),
  (err) => {
    console.error(err);
    process.exit(1);
  },
);

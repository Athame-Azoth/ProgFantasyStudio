// PreToolUse write-once guard for baseline/actual snapshots; prints a deny decision or nothing; never throws.
//   node scripts/guard-snapshot.mjs   (exec-form PreToolUse hook on Write|Edit|MultiEdit)
// Denies Write/Edit/MultiEdit on an EXISTING series/ note with `type: snapshot` and
// `track: baseline` or `track: actual`. New files (including `_rN` corrections), planned
// snapshots and every other file are allowed. Any error fails open: no output, exit 0.
import fs from 'node:fs';
import path from 'node:path';
import { readNote } from './lib/canon.mjs';

const GUARDED_TOOLS = new Set(['Write', 'Edit', 'MultiEdit']);

function main() {
  let input;
  try {
    input = JSON.parse(fs.readFileSync(0, 'utf8'));
  } catch {
    return;
  }
  if (!input || typeof input !== 'object') return;
  if (!GUARDED_TOOLS.has(input.tool_name)) return;
  const file = input.tool_input && input.tool_input.file_path;
  if (typeof file !== 'string' || file === '') return;

  const root = process.env.CLAUDE_PROJECT_DIR || input.cwd;
  if (!root) return;
  const abs = path.resolve(file);
  const rel = path.relative(path.resolve(root), abs);
  if (rel === '' || rel.startsWith('..') || path.isAbsolute(rel)) return;
  const relPosix = rel.split(path.sep).join('/');
  if (!relPosix.startsWith('series/') || !relPosix.endsWith('.md')) return;
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) return;

  const { fm } = readNote(fs.readFileSync(abs, 'utf8'));
  const writeOnce = fm.type === 'snapshot' && (fm.track === 'baseline' || fm.track === 'actual');
  if (!writeOnce) return;

  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: `${relPosix} is a write-once ${fm.track} snapshot. Do not edit it: write a correction as a new _rN file with supersedes (node scripts/canon-query.mjs snapshot-name ... --correction).`,
    },
  }));
}

try {
  main();
} catch {
  // fail open: the guard must never break unrelated tools
}
process.exitCode = 0;

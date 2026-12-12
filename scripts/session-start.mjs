#!/usr/bin/env node
// SessionStart hook (exec form). Injects the active series context. Read-only; always exits 0.
import fs from 'node:fs';
import path from 'node:path';
import { buildSessionContext } from './lib/session-context.mjs';

function emit(text) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }));
}

try {
  let input = {};
  try { input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { /* tolerate malformed stdin */ }
  if (input === null || typeof input !== 'object') input = {};
  const root = path.resolve(process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd());
  emit(buildSessionContext(root, { source: typeof input.source === 'string' ? input.source : 'startup', maxChars: 8000 }));
} catch (e) {
  emit(`PFS series context unavailable: ${e && e.message ? e.message : String(e)}`);
}
process.exitCode = 0;

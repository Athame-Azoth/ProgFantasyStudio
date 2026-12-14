#!/usr/bin/env node
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');

function defaultValue(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

function defaultHermesHome() {
  if (process.env.HERMES_HOME) return process.env.HERMES_HOME;
  if (process.platform === 'win32') {
    const local = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    return path.join(local, 'hermes');
  }
  return path.join(os.homedir(), '.hermes');
}

const home = path.resolve(defaultValue('--home', process.env.HERMES_HOME || defaultHermesHome()));
const skillTarget = path.join(home, 'skills', 'pfs');
const pluginTarget = path.join(home, 'plugins', 'pfs');

async function copyDir(source, target) {
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.cp(source, target, { recursive: true });
}

if (process.argv.includes('--help')) {
  console.log(`Usage: node hermes/scripts/install.mjs [--home <hermes-home>]

Copies hermes/skills/pfs to <hermes-home>/skills/pfs
and hermes/plugins/pfs to <hermes-home>/plugins/pfs.

The plugin is opt-in. After installing:
  hermes plugins enable pfs
Then restart Hermes.`);
  process.exit(0);
}

await copyDir(path.join(root, 'skills', 'pfs'), skillTarget);
await copyDir(path.join(root, 'plugins', 'pfs'), pluginTarget);

console.log(`Installed skill: ${skillTarget}`);
console.log(`Installed plugin: ${pluginTarget}`);
console.log('Next: hermes plugins enable pfs');
console.log('Then restart Hermes.');
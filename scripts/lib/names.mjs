// Name-check library (pure; no file system access).
// Parses banned-name lists (fixed untyped files `_studio/naming/BANNED-NAMES.md` and
// `series/<slug>/BANNED-NAMES.md`) and checks candidate names against them and existing names.
// Used by `canon-query.mjs check-names`.

export const BANNED_LINE_RE = /^- ([^|]+?)\s*\|\s*(seed|seen)\b\s*(.*)$/;

const NEAR_MIN = 4;
const RANK = { banned: 3, taken: 2, near: 1, free: 0 };

/** NFD, strip diacritics, lowercase, trim, collapse whitespace. */
export function normalizeName(s) {
  return String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ');
}

/** Normalized tokens, split on whitespace, apostrophes and hyphens. */
export function nameTokens(s) {
  return normalizeName(s).split(/[\s'’‐‑-]+/).filter(Boolean);
}

/** Entries of the `## Names` section: { entries: [{ name, kind, note, source }], errors: [] }. */
export function parseBannedList(text, source) {
  const entries = [];
  const errors = [];
  let inNames = false;
  for (const raw of String(text).replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.replace(/\s+$/, '');
    if (/^#{1,6}\s/.test(line)) {
      inNames = /^##\s+Names$/.test(line);
      continue;
    }
    if (!inNames || !line.startsWith('- ')) continue;
    const m = line.match(BANNED_LINE_RE);
    if (!m) {
      errors.push(`${source}: cannot parse "${line}"`);
      continue;
    }
    entries.push({ name: m[1].trim(), kind: m[2], note: m[3].trim(), source });
  }
  return { entries, errors };
}

function hitLabel(entry) {
  const scope = String(entry.source).startsWith('_studio/') ? 'studio' : 'series';
  return `${entry.name} (${scope} ${entry.kind}${entry.note ? ' ' + entry.note : ''})`;
}

function containsRun(hay, needle) {
  if (!needle.length || needle.length > hay.length) return false;
  for (let i = 0; i + needle.length <= hay.length; i++) {
    if (needle.every((t, k) => hay[i + k] === t)) return true;
  }
  return false;
}

/**
 * Check candidates. `banned`: parsed entries; `existing`: [{ name, rel }].
 * Returns, in input order, [{ name, status, banned: [labels], taken: [paths], near: [labels] }].
 * Precedence: banned > taken > near > free. Whole-token matches are banned; a banned token of
 * 4+ characters inside a longer candidate token is `near`.
 */
export function checkNames(candidates, { banned = [], existing = [] } = {}) {
  return candidates.map((name) => {
    const tokens = nameTokens(name);
    const key = normalizeName(name);
    const res = { name, status: 'free', banned: [], taken: [], near: [] };
    for (const entry of banned) {
      const et = nameTokens(entry.name);
      if (containsRun(tokens, et)) {
        res.banned.push(hitLabel(entry));
      } else if (et.some((b) => b.length >= NEAR_MIN && tokens.some((t) => t.length > b.length && t.includes(b)))) {
        res.near.push(hitLabel(entry));
      }
    }
    for (const ex of existing) {
      if (normalizeName(ex.name) === key && !res.taken.includes(ex.rel)) res.taken.push(ex.rel);
    }
    for (const s of ['near', 'taken', 'banned']) if (res[s].length && RANK[s] > RANK[res.status]) res.status = s;
    return res;
  });
}

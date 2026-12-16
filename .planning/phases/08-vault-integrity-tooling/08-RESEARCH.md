# Phase 8: Vault Integrity Tooling - Research

**Researched:** 2026-12-15
**Domain:** Whole-vault integrity validation (`validate.mjs`), git-backed snapshot immutability checks, template-schema parity, and character snapshot diffing (`snapshot-diff.mjs`)
**Confidence:** HIGH (grounded directly in settled schemas, existing helper libraries, and live vault notes in `series/uat-outline/`)

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| TLS-01 | `validate.mjs` checks schemas/types, duplicate filenames, broken links and orphans, stale `as_of` values, snapshot immutability (via git), harness purity (no content references in the harness), and that templates match the schemas | Reuses `loadRegistry`, `lintNote`, `inScope`, `EXCLUDED_BASENAMES`, `walkMarkdown`, `findNameCollisions`, `headSync`, plus git history checks, link/orphan graph traversal, and static template key/heading checks |
| TLS-02 | `snapshot-diff.mjs` shows what changed between two snapshots of a character | Reuses `readNote`, `loadCast`, `linkTarget`, `SNAPSHOT_OWNED_KEYS`, plus Markdown table row diffing and frontmatter/relationship set diffing |
</phase_requirements>

## Project Constraints (from CLAUDE.md, .claude/rules, and Phases 1-7)

- Node `>= 22` ESM `.mjs` with `yaml` `2.9.1` as the only external dependency (`node:fs`, `node:path`, `node:child_process`, `node:util` built-ins).
- Read-only CLI scripts: never write vault files, support `--root <dir>` and `--json`, exit `2` on usage errors.
- Test fixtures in `scripts/test/` must be inline strings or `fs.mkdtempSync` temp vaults (never `.md` fixture files committed in the vault).
- `.claude/rules/pfs-core.md` must stay under 200 lines (currently 152 lines).
- `.claude/settings.json` `permissions.allow` is strictly asserted by `scripts/check-foundation.mjs` (`canon-query.mjs`, `readiness.mjs`, `pacing.mjs`); do not add new entries without explicit author approval.
- Harness purity: `.claude/`, `_studio/`, and `scripts/` (outside `scripts/test/`) must never reference real series slugs or series content.

## Existing Reusable Assets

| Need | Existing Code |
|------|---------------|
| Schema & field registry | `loadRegistry(root)`, `OBSIDIAN_TYPE`, `extractBlock(s)` in `scripts/lib/schemas.mjs` |
| Frontmatter & path lint | `lintNote(text, relPosix, registry)`, `inScope(relPosix)`, `checkFilename`, `EXCLUDED_BASENAMES` in `scripts/lib/frontmatter.mjs` |
| Types sync check | `scripts/sync-types.mjs` (`--check` logic against `.obsidian/types.json`) |
| Vault walking & note parsing | `readNote(text)`, `walkMarkdown(root, relDir)`, `readActive(root)`, `findNameCollisions` in `scripts/lib/canon.mjs` |
| Cast, `as_of`, and `headSync` | `loadCast(root, slug)`, `headSync({ characters, snapshots })`, `linkTarget(v)`, `SNAPSHOT_OWNED_KEYS`, `MIRROR_FIELDS` in `scripts/lib/cast.mjs` |
| Template render & lint test | `scripts/test/templates.test.mjs` |
| Harness checks | `scripts/check-foundation.mjs` |

## Real-Vault Edge Cases (Observed in `series/uat-outline/` and `_studio/`)

Inspecting live notes in `series/uat-outline/` and `_studio/` surfaced five critical false-positive traps that `validate.mjs` must handle explicitly:

1. **Exempt repeating basenames (`_studio/schemas/filenames.md`):**
   - Root/studio fixed names: `README.md`, `CLAUDE.md`, `STUDIO.md`, `AUTHOR.md`, `SERIES-INDEX.md`, `ACTIVE.md`, `BANNED-NAMES.md`.
   - Per-series fixed names: `STATE.md`, `CLAUDE.md`, `DASHBOARD.md`, `BANNED-NAMES.md`, `PARKING.md`, `dashboard.base`, and `queries/as-of.md` (`type: query` at `series/<slug>/queries/as-of.md`).
   - Per-facet fixed names inside `_studio/facets/<facet_id>/`: `MODULE.md`, `conventions.md`, `checklist.md`, `sheet-fields.md`, `tropes.md`, `prompts.md`.
   - Bare wikilinks targeting an exempt repeating name (e.g., `[[STATE]]` or `[[MODULE]]`) are ambiguous and should be flagged (`AMBIGUOUS_LINK`); path-qualified links (`[[series/<slug>/STATE|STATE]]`, `[[_studio/tones/cinematic|Cinematic]]`) resolve cleanly by exact vault-relative path.

2. **Wikilinks inside code blocks, inline code, and Markdown tables:**
   - Generated `series/<slug>/CLAUDE.md` files contain inline backtick examples like `` `[[<slug>-D-0001-<topic>]]` ``. Stripping fenced code blocks and inline code spans (`` `[^`\n]+` ``) before scanning body wikilinks avoids false broken-link errors.
   - Markdown table links (such as in `_studio/STUDIO.md`) escape the alias pipe as `\|`: `[[_studio/tones/chuunibyou\|chuunibyou]]`. Link extraction must strip trailing `\` before `|` when normalizing targets.
   - Schema docs (`_studio/schemas/*.md`), skeleton templates (`_studio/skeleton/SKELETON.md`), and Templater templates (`_studio/templates/*.md`) contain illustrative placeholder wikilinks in prose (e.g., `[[Alias]]`, `[[Note]]`) and must be excluded from outbound link target validation.

3. **Orphan exemptions:**
   - Fixed per-series utility files (`STATE.md`, `CLAUDE.md`, `DASHBOARD.md`, `BANNED-NAMES.md`, `PARKING.md`, `queries/as-of.md`) are entrypoints and must not be flagged as orphans.
   - `sessions/` (unpromoted brainstorms/interviews) and `parking/` (intentionally out-of-order ideas) naturally have zero inbound links and must be exempt from orphan reporting.
   - Content notes in `world/`, `system/`, `cast/`, `heroines/`, `story/`, `plans/`, and `decisions/` are expected to be reachable via at least one inbound wikilink (e.g. from `STATE.md` `## Established`, decision `affects`, session `Ruling`, or cross-note wikilinks).

4. **Snapshot immutability via git:**
   - Only `track: baseline` and `track: actual` snapshots are write-once; `planned` snapshots and new `_rN` files are mutable/additive.
   - `git log --follow --format=%H -- <rel>` (or `git log --format=%H -- <rel>`) having `> 1` commit, or `git status --porcelain -- <rel>` showing working-tree modification (`M` / `R` / `D` in index or worktree) on an already-committed baseline/actual snapshot, indicates an immutability violation.
   - If `validate.mjs` is run on a directory without a git repository (e.g. an uninitialized temp vault), emit a single `WARN` instead of crashing.

5. **Template-to-schema parity (`_studio/templates/`):**
   - Currently `_studio/templates/` contains `character-full.md` and `character-line.md` (plus `.gitkeep`), both targeting `type: character`.
   - `character-full.md` emits `faction` conditionally via `<% factionLine %>` (omitted when `role === "mc"` per `exempt_full: { mc: [faction] }`). Static template inspection must recognize `<% factionLine %>` (or evaluate/strip `<%* ... -%>` + substitute placeholder tokens) and check keys against `registry.types.character` (`required`, `required_full`, `optional`, `patterns`), as well as verifying body headings match `_studio/schemas/character.md` `## Body sections`.

## Architecture Patterns

### `scripts/lib/validate.mjs` + `scripts/validate.mjs`
- Pure/read-only `validateVault(root, { series, only, skipGit })` returning `{ ok, findings, warnings, counts }` and `formatValidation(report)`.
- Finding shape: `{ code, file, detail, severity }` where `code` is one of `SCHEMA`, `DUPLICATE_NAME`, `BROKEN_LINK`, `AMBIGUOUS_LINK`, `ORPHAN`, `STALE_AS_OF`, `MISSING_BASELINE`, `IMMUTABLE_SNAPSHOT`, `HARNESS_PURITY`, `TEMPLATE_SCHEMA`.
- CLI exits `0` when `findings.length === 0` (and no `--strict` warnings), `1` when any finding exists, `2` on usage errors.

### `scripts/lib/snapshot-diff.mjs` + `scripts/snapshot-diff.mjs`
- Pure `diffSnapshots(snapA, snapB)` returning `{ from, to, sameCharacter, axes, progression, stats, relationships, sections, warnings }` and `formatSnapshotDiff(diff)`.
- Parses Markdown tables in `## Stat block`, `## Techniques / Skills`, and `## Equipment / Treasures` into row records keyed by first column (`Quality`, `Technique`, `Item`) so table edits appear cleanly as `+` / `-` / `~` changes, with line-level fallback for prose sections (`## Relationships`, `## Condition and goals (as of this point)`, `## Knows / doesn't know`, `## Change notes`).
- CLI resolves either file paths or snapshot basenames (in `--series` or active series) and prints human-readable diff or `--json`.

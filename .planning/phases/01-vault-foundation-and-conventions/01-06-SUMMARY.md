---
phase: 01-vault-foundation-and-conventions
plan: 06
subsystem: obsidian-config
tags: [obsidian, templater, dataview, property-types, git]
requires: [01-01, 01-02]
provides:
  - scripts/sync-types.mjs (registry -> .obsidian/types.json, --check mode, Obsidian-running guard)
  - .obsidian/types.json (69 registry fields typed)
  - Curated, tracked .obsidian/ (12 files) with Templater lockdown and core Templates off
affects: [01-07]
tech-stack:
  added: []
  patterns: [generated Obsidian config from schema registry, merge-preserving author-made property types, write .obsidian only while Obsidian is closed]
key-files:
  created:
    - scripts/sync-types.mjs
    - .obsidian/types.json
    - .obsidian/community-plugins.json
    - .obsidian/plugins/templater-obsidian/data.json
  modified:
    - .obsidian/app.json
    - .obsidian/core-plugins.json
decisions:
  - Tasks 2 and 3 share one commit, as the plan's Task 3 staging list specifies (sync-types.mjs + types.json + config)
  - sync-types --check compares registry keys only; author-made extra keys in types.json are never flagged
metrics:
  duration: 6min
  completed: 2026-12-11
---

# Phase 1 Plan 06: Curated Obsidian Config Summary

Twelve curated `.obsidian/` files are now tracked in git. Dataview and Templater are enabled, core Templates is off, Templater is locked down (templates folder `_studio/templates`, folder trigger mode, matching files only, no folder or file templates, and `series/`, `_author/`, `_studio/`, `scripts/` ignored on creation), `node_modules/` is hidden from the vault, and `.obsidian/types.json` is generated from the field registry by `scripts/sync-types.mjs`.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Author closes Obsidian | (checkpoint) | none. Confirmed: `tasklist` shows 0 Obsidian.exe |
| 2 | sync-types.mjs + generated types.json | 240a30b | scripts/sync-types.mjs, .obsidian/types.json |
| 3 | Hardened config committed | 240a30b | app.json, appearance.json, core-plugins.json, community-plugins.json, templater data.json, plugin main.js/manifest.json/styles.css |

## Verification

- `node scripts/sync-types.mjs` wrote 69 types. `--check` prints `types.json in sync`
- types.json values: realm_tier, t_sort, story_sort = number. faction = text. allies = multitext. aliases = aliases. tags = tags. session_date = date. No `stat_` keys
- `node scripts/check-foundation.mjs --only obsidian,git`: 20 passed, 0 failed
- `git ls-files .obsidian | wc -l` = 12. No workspace files tracked
- Obsidian was not running for any `.obsidian/` write (checked before Task 2 and again before Task 3)

## Notes for later

- **Licensing (template export):** Templater is reported as AGPL-3.0 and Dataview as MIT. This is unverified. Check both before redistributing the plugin binaries in a template.
- **Dataview version:** the installed and committed Dataview is 0.5.68, not the 0.5.70 named in research. It works, but updating in-app would bring it in line. Re-commit main.js and manifest.json after updating.
- Live Templater behavior with Obsidian open is verified in Plan 07. The `trigger_on_file_creation` and `enable_system_commands` toggles are per-device and are not stored in data.json.

## Deviations from Plan

None. The plan was executed as written.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: scripts/sync-types.mjs, .obsidian/types.json, .obsidian/plugins/templater-obsidian/data.json, .obsidian/community-plugins.json
- FOUND: commit 240a30b

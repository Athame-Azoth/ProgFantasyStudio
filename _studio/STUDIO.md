# Studio

This folder holds harness knowledge only: shared schemas, templates, skeletons, and genre material. It never holds series content.

| Folder | Purpose | Arrives in |
|--------|---------|------------|
| `schemas/` | Note-type schemas and the field registry | Phase 1 |
| `templates/` | Templater templates for notes the author creates by hand | Phase 5 |
| `skeleton/` | Plain Markdown skeletons Claude copies when starting a new series | Phase 2 |
| `facets/` | Genre facet modules | Phase 3 (available) |
| `tones/` | Tone profiles | Phase 3 (available) |
| `checklists/` | Readiness gate checklists; [[_studio/checklists/core-world\|core world (G1)]], [[_studio/checklists/core-cast\|core cast (G4)]], [[_studio/checklists/core-protagonist\|core protagonist (G5)]], [[_studio/checklists/core-outline\|core outline (G6)]] | Phase 4-7 (available) |
| `naming/` | Studio banned-name list ([[_studio/naming/BANNED-NAMES\|BANNED-NAMES]]) | Phase 4 (available) |

## Facets

A series declares its facets in STATE `facets`; `_core-progression` is implicit and never listed. The rules (one or more progression, exactly one interface, one or more relationship, one or more skin) and the conflicts are in [[_studio/schemas/facet|facet schema]]; change a series' composition with `/pfs:promote --direct set composition`.

G1 World = the core world checklist plus each facet's [G1] items; G2 and G3 = `_core-progression` plus each facet's [G2]/[G3] items. `node scripts/readiness.mjs` reports coverage. G4 Cast = the core cast checklist plus each facet's [G4] items; it never requires an MC. G5 Protagonist/Conflict = the core protagonist checklist plus each facet's [G5] items. G6 Outline = the core outline checklist plus any facet's [G6] items; it covers the series arc with its power curve and a detailed Book 1.

| Family | Facet ID | Name | Prefix | Module | Checklist |
|---|---|---|---|---|---|
| core | `_core-progression` | Core progression (implicit) | CP | [[_studio/facets/_core-progression/MODULE\|module]] | [[_studio/facets/_core-progression/checklist\|checklist]] |
| progression | `progression.cultivation-realms` | Cultivation realms | CR | [[_studio/facets/progression.cultivation-realms/MODULE\|module]] | [[_studio/facets/progression.cultivation-realms/checklist\|checklist]] |
| progression | `progression.custom-cultivation` | Custom cultivation | CC | [[_studio/facets/progression.custom-cultivation/MODULE\|module]] | [[_studio/facets/progression.custom-cultivation/checklist\|checklist]] |
| progression | `progression.levels-classes` | Levels and classes | LC | [[_studio/facets/progression.levels-classes/MODULE\|module]] | [[_studio/facets/progression.levels-classes/checklist\|checklist]] |
| progression | `progression.dungeon-core` | Dungeon core | DC | [[_studio/facets/progression.dungeon-core/MODULE\|module]] | [[_studio/facets/progression.dungeon-core/checklist\|checklist]] |
| progression | `progression.tower-climb` | Tower climb | TC | [[_studio/facets/progression.tower-climb/MODULE\|module]] | [[_studio/facets/progression.tower-climb/checklist\|checklist]] |
| progression | `progression.crafting` | Crafting | CF | [[_studio/facets/progression.crafting/MODULE\|module]] | [[_studio/facets/progression.crafting/checklist\|checklist]] |
| interface | `interface.system-ui` | System UI | SU | [[_studio/facets/interface.system-ui/MODULE\|module]] | [[_studio/facets/interface.system-ui/checklist\|checklist]] |
| interface | `interface.none` | No interface | IN | [[_studio/facets/interface.none/MODULE\|module]] | [[_studio/facets/interface.none/checklist\|checklist]] |
| relationship | `relationship.none` | No relationship structure | RN | [[_studio/facets/relationship.none/MODULE\|module]] | [[_studio/facets/relationship.none/checklist\|checklist]] |
| relationship | `relationship.harem` | Harem | HM | [[_studio/facets/relationship.harem/MODULE\|module]] | [[_studio/facets/relationship.harem/checklist\|checklist]] |
| relationship | `relationship.gacha-roster` | Gacha roster | GR | [[_studio/facets/relationship.gacha-roster/MODULE\|module]] | [[_studio/facets/relationship.gacha-roster/checklist\|checklist]] |
| skin | `skin.xianxia` | Xianxia | SX | [[_studio/facets/skin.xianxia/MODULE\|module]] | [[_studio/facets/skin.xianxia/checklist\|checklist]] |
| skin | `skin.western-fantasy` | Western fantasy | SW | [[_studio/facets/skin.western-fantasy/MODULE\|module]] | [[_studio/facets/skin.western-fantasy/checklist\|checklist]] |
| skin | `skin.sci-fi` | Sci-fi | SS | [[_studio/facets/skin.sci-fi/MODULE\|module]] | [[_studio/facets/skin.sci-fi/checklist\|checklist]] |
| skin | `skin.modern` | Modern | SM | [[_studio/facets/skin.modern/MODULE\|module]] | [[_studio/facets/skin.modern/checklist\|checklist]] |
| skin | `skin.eldritch` | Eldritch | SE | [[_studio/facets/skin.eldritch/MODULE\|module]] | [[_studio/facets/skin.eldritch/checklist\|checklist]] |

## Tones

A series declares exactly one `tone`, with its tweaks in the STATE `## Composition` section; to add a tone, write one file in the format of [[_studio/schemas/tone|tone schema]].

| Tone | Touchstones | File |
|---|---|---|
| Chuunibyou | Reverend Insanity first; The Eminence in Shadow aesthetics; Code Geass mastermind | [[_studio/tones/chuunibyou\|chuunibyou]] |
| Cinematic | Dungeon Crawler Carl, He Who Fights With Monsters, Primal Hunter | [[_studio/tones/cinematic\|cinematic]] |

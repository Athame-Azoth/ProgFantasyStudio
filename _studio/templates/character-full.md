<%*
const name = await tp.system.prompt("Character name (ASCII file name, e.g. Lin Wei)", "", true);
const role = await tp.system.suggester(["mc", "heroine", "love-interest", "rival", "mentor", "villain", "supporting", "minor"], ["mc", "heroine", "love-interest", "rival", "mentor", "villain", "supporting", "minor"], true);
const display = await tp.system.prompt("Display name (may carry tone marks)", name, true);
const species = await tp.system.prompt("Species or race", "human", true);
const faction = await tp.system.prompt("Primary faction (note name; may be empty for an mc)", "", true);
if (role !== "mc" && !faction.trim()) throw new Error("Primary faction is required for a full sheet unless the role is mc (note name, e.g. Azure Cloud Sect)");
const factionLine = faction.trim() ? `faction: "[[${faction.trim()}]]"` : "";
const model = await tp.system.suggester(["cultivation-realms", "custom-cultivation", "levels-classes", "dungeon-core", "tower-climb", "crafting", "hybrid"], ["cultivation-realms", "custom-cultivation", "levels-classes", "dungeon-core", "tower-climb", "crafting", "hybrid"], true);
const realm = await tp.system.prompt("Current realm or level band", "", true);
const tier = Number(await tp.system.prompt("realm_tier (integer, 0 = mortal)", "1", true));
const year = Number(await tp.system.prompt("In-world year (integer)", "1", true));
const day = Number(await tp.system.prompt("Day of the year (0-based integer)", "0", true));
if (![tier, year, day].every(Number.isInteger)) throw new Error("realm_tier, year and day must be integers");
const tsort = year * 1000 + day;
const tlabel = `Year ${year}, day ${day}`;
const parts = tp.file.folder(true).split("/");
const slug = parts[0] === "series" && parts[1] ? parts[1] : await tp.system.prompt("Series slug", "", true);
await tp.file.move(`series/${slug}/cast/${name}/${name}`);
-%>
---
type: character
status: draft
schema_version: 1
series: <% slug %>
role: <% role %>
sheet_detail: full
display_name: "<% display %>"
species: <% species %>
<% factionLine %>
progression_model: <% model %>
realm: "<% realm %>"
realm_tier: <% tier %>
t_year: <% year %>
t_day: <% day %>
t_sort: <% tsort %>
t_label: "<% tlabel %>"
---
# <% name %>

Draft sheet from the Templater template. It becomes canon only through `/pfs:promote --direct make <% name %> canon`, which also writes the baseline snapshot (D-01). Add facet sheet-fields from the series' facets (`_studio/facets/<id>/sheet-fields.md`) in Properties.

## Attributes and qualities

| Quality | Value or description | Notes |
|---|---|---|

## Skills and techniques

| Technique | Grade | Mastery | Notes |
|---|---|---|---|

## Equipment, treasures and resources

| Item | Grade | Notes |
|---|---|---|

## Relationships

## Wants, wounds and goals

## Voice

## Snapshot history

(none yet; /pfs:promote writes the baseline snapshot when this sheet becomes canon)

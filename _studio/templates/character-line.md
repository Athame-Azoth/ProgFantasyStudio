<%*
const name = await tp.system.prompt("Character name (ASCII file name, e.g. Old Tam)", "", true);
const role = await tp.system.suggester(["minor", "supporting", "mentor", "villain", "rival", "heroine", "love-interest", "mc"], ["minor", "supporting", "mentor", "villain", "rival", "heroine", "love-interest", "mc"], true);
const realm = await tp.system.prompt("Current realm or level band", "", true);
const tier = Number(await tp.system.prompt("realm_tier (integer, 0 = mortal)", "0", true));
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
sheet_detail: line
realm: "<% realm %>"
realm_tier: <% tier %>
t_year: <% year %>
t_day: <% day %>
t_sort: <% tsort %>
t_label: "<% tlabel %>"
---
# <% name %>

Stat-line draft from the Templater template. It becomes canon only through `/pfs:promote --direct make <% name %> canon`, with no baseline snapshot unless asked (D-07).

## Relationships

## Wants, wounds and goals

## Snapshot history

(none: stat-line character; a baseline only on request, D-07)

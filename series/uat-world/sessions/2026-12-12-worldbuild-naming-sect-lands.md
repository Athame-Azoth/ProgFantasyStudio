---
type: session
status: draft
schema_version: 1
series: uat-world
mode: worldbuild
session_date: 2026-12-12
---
# Worldbuild: naming, sect lands

## Goal

Set the naming convention for the single standard xianxia culture (working slug `sect-lands`, a placeholder rather than an in-world name), for the note `naming-sect-lands`. Items: CW-16, CW-17, SX-04. The author also wants three disciple names.

## Log

- The author said: "One standard xianxia culture".
- Sources read: skin.xianxia conventions (pinyin without tone marks in filenames; sect names as translated compounds or pinyin, chosen once; consistent honorifics; one technique register), cultivation-realms conventions (realm names as translated compounds; Heaven/Earth/Mystic/Yellow grades), interface.none conventions (titles and epithets as public power markers).
- Avoided famous xianxia MC names (for example Fang Yuan, Han Li, Wang Lin, Meng Hao, Lin Feng, Ye Fan, Xiao Yan).
- Checked 9 candidates with check-names: all free.
- Turn 1: Claude offered three convention options (the register axis) and three example disciples.
- Turn 2: The author said: "P3. Ban Qin Shuo". This is a preference, not a ruling; P3 stays open for /pfs:promote.
- Added Qin Shuo to `series/uat-world/BANNED-NAMES.md` (author flag); check-names now reports it as banned.
- Claude drafted the full naming note as P5 (P3's convention) and replaced Qin Shuo with the spare Lu Zhaoxi (re-checked: free).

## Proposals

### P1: Translated-novel register
Ruling: open
Covers: CW-16, CW-17, SX-04
Personal names in pinyin without tone marks, surname first, usually with a two-syllable given name. Sect, place, realm and technique names as translated English compounds. Honorifics in English (Senior Brother, Junior Sister, Elder, Patriarch, Master). (Genre default.) Phonology: standard Mandarin syllables only; no invented syllables, no Western clusters.

### P2: Full pinyin register
Ruling: open
Covers: CW-16, CW-17, SX-04
Personal names as in P1, but sect and place names are also pinyin (with an English gloss on first use), and honorifics are pinyin (shixiong, shijie, shifu, zhanglao). Realm and technique names stay translated, for readability. Higher authenticity, but a steeper start for readers.

### P3: Translated register plus earned dao names
Ruling: open
Covers: CW-16, CW-17, SX-04
P1, plus: at a high realm a cultivator takes, or is given, a dao name or epithet in translated English (a title-style name, not a given name), which replaces the birth name in public use. Names then mark power, which fits interface.none (titles as markers) and the chuunibyou register. Which realm grants it is left to the ladder stage.

### P4: Three example disciples
Ruling: open
Example names for the `## Example names` section, valid under P1-P3 (all passed check-names):
- Shen Yuheng
- Gu Wanqing
- Qin Shuo
Spares (also free): Lu Zhaoxi, Jiang Hanlu, Wei Changfeng, Tang Muyin, Pei Ruolan, Zhou Ciyuan.

### P5: Naming note draft for naming-sect-lands (P3 register)
Ruling: open
Covers: CW-16, CW-17, SX-04
For a `world` note `naming-sect-lands` with `area: naming`. Supersedes P3 and P4 if accepted (rule P3 and P4 as parked or rejected to avoid duplicates).
- **Phonology:** standard Mandarin syllables only (skin.xianxia). No invented syllables, no Western consonant clusters, no syllables outside pinyin.
- **Name structure:**
  - Birth names: surname first, usually a one-syllable surname and a two-syllable given name; one-syllable given names are allowed.
  - Generation characters are optional within clans.
  - At a high realm, a cultivator takes or is given a dao name, an epithet in translated English (for example the pattern "<image> <title>"), which replaces the birth name in public use. Who grants it, and at which realm, is set by the ladder stage (interface.none: titles as public markers).
- **Honorifics:** in English, used consistently: Senior Brother, Senior Sister, Junior Brother, Junior Sister, Elder, Master, Patriarch (skin.xianxia).
- **Place, sect, realm and technique names:** translated English compounds in one poetic register (skin.xianxia, cultivation-realms). Sect names are chosen once and kept. Realm names are consistent translations.
- **Romanization:** pinyin without tone marks, in text and filenames. True names go in `display_name` or `native_name`.
- **Example names** (checked with check-names): Shen Yuheng, Gu Wanqing, Lu Zhaoxi.
- **Avoid:**
  - famous xianxia MC names (Fang Yuan, Han Li, Wang Lin, Meng Hao, Lin Feng, Ye Fan, Xiao Yan);
  - mixing pinyin and translated sect names;
  - English given names;
  - tone marks;
  - names on the series and studio banned lists (currently Qin Shuo).

## Outcomes

(none yet)

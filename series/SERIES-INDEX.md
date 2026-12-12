# Series

Each series gets one folder here, named by its slug: `series/<slug>/`. Series folders are created by `/pfs:new-series` from `_studio/skeleton/SKELETON.md`.

`series/ACTIVE.md` names the active series (`active: "<slug>"`). Claude loads that series' `STATE.md` at session start; say "switch to <slug>" to change it.

Every series folder has fixed files such as `STATE.md` and `CLAUDE.md`. Because every series has files with these names, always link them by full path (for example `series/<slug>/STATE.md`), never by bare basename.

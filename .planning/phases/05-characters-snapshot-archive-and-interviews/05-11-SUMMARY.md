---
phase: 05-characters-snapshot-archive-and-interviews
plan: 11
subsystem: uat
tags: [uat, cast, snapshots, interview, g4]
requirements-completed: [CHR-01, CHR-02, CHR-03, CHR-04, CHR-05, CHR-06, CHR-07, CHR-08, CHR-09, CHR-10]
completed: 2026-12-13
---

# Phase 5 Plan 11: Live acceptance Summary

The author ran the eleven-step live test on the throwaway series `uat-cast` and typed "approved". The series was then deleted and `series/ACTIVE.md` set back to `apecore` (the value before the test).

## Results

Checked in files or script output before deletion:

- Baselines, a planned snapshot with its `_r2`, and an actual snapshot existed; the head sheet followed the actual snapshot and `canon-query cast` reported no SYNC line.
- The interview session note held proposals with `Ruling: open`.
- A Templater `character-line` draft (Yung Fao) became canon through `--direct make ... canon` (run after the first approval).
- A mirror offer was declined and `canon-query cast` reported the one-sided link as a `MIRROR` info line (second run).
- `readiness --gate G4` printed the G4 Cast block.
- `npm test` 430/430, `check-foundation` 210/210.

Author approval only (no file evidence possible): the write-once guard refusal, Obsidian Bases and Dataview rendering, in-character and out-of-character dialogue behaviour, `/pfs:status` output in the session.

## Deviations

- Step 3 of the test script expected a mirror offer for a mentor link. `mentors` is one-way by design (`MIRROR_FIELDS`), so none was due. The mirror was tested afterwards with an allies pair.
- Obsidian rewrote `series/apecore/dashboard.base` into its own YAML layout (same five views). The rewrite is kept. The skeleton still uses the compact layout, so Obsidian will reformat each new series' dashboard on first open.
- A test `query_year` edit in `series/apecore/queries/as-of.md` was reverted by the author.

## Self-Check: PASSED

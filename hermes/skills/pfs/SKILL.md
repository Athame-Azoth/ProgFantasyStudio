---
name: pfs
description: "Discovery-led, hybrid progression-fantasy writing workflow with live-canon stamping, canon-debt tracking, and advisory checks. Use when building, drafting, or checking a ProgFantasyStudio series in Hermes."
version: 0.1.0
metadata:
  hermes:
    tags: [writing, progression-fantasy, hermes, canon]
---

# pfs

Use this skill for ProgFantasyStudio work in Hermes: worldbuilding, drafting, canon checks, publication stamping, and quality review. It is an umbrella. Follow the router, then the relevant reference. Do not create a separate command for every task.

## When to use

- The user is working in a ProgFantasyStudio series or asks about canon, publication, progression, characters, outline, pacing, roster overlap, or tonal and relationship consistency.
- The user asks how the Hermes harness works.

## Procedure

1. Read `hermes/POLICY.md` and `references/router.md`. Confirm the mode: discovery-first by default; plan on demand when the user asks for an outline or plan.
2. Identify the task: draft, worldbuild, character or protagonist, outline, stamp or publish, canon check, ledger review, or quality check.
3. Follow the relevant reference. For full workflow procedures that are not yet present, use `foundations.md` and `quality-checks.md` and keep the author in the decision loop.
4. Never treat an unstamped edit as live canon. A stamp makes a version live. At stamp time, run the conflict check: a current-live conflict is a hard stop unless it is a correction or an accepted retcon; a superseded-only conflict is a warning.
5. When the canon-debt ledger changes, give a compact note. Count only issues explicitly dismissed without explanation. Silence is pending. Explaining or resolving decrements; dismissing leaves it standing.
6. For tonal, relationship, or genre-contract issues, give a strong warning with the contract, moment, expected norm, departure, intended effect, and options. The author may override without a reason; record it as unexplained and nudge once.
7. Do not invent publication URLs, identifiers, or platform fields. Ask for them.
8. Verify: run `node hermes/scripts/repro.mjs` when policy behavior changes; use the install smoke test after changing the skill or plugin.

## References

- `references/router.md` — task routing and modes.
- `references/canon-lifecycle.md` — draft and live, stamps, hard stops, corrections, retcons, superseded warnings, hitlists.
- `references/canon-debt.md` — ledger model and count.
- `references/foundations.md` — per-series foundation, protagonist trajectory, powerscale legibility.
- `references/quality-checks.md` — roster, pacing, tonal and relationship checks, overrides.

## Pitfalls

- Do not gate on the debt count; it is an attention metric.
- Do not create separate weighted scores for power creep, pacing, or roster.
- Do not count silence as a dismiss.
- Do not silently rewrite published snapshots.
- Do not pretend the system knows what old readers remember; flag central facts and ask.

## Verification

- `node --test hermes/tests/policy.test.mjs`
- `node hermes/scripts/repro.mjs`
- Install smoke: run `pfs_version`, confirm `/pfs` loads.
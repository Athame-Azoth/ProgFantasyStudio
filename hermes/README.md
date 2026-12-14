# Hermes Source Tree

This directory contains the Hermes-side source for the ProgFantasyStudio workflow: the `pfs` umbrella skill, the `pfs` plugin, the policy, deterministic policy helpers, and reproduction scripts.

## Status

Scaffold with real policy and tests.

Present:

- `POLICY.md` — the canon, publication, debt-count, and quality-check policy.
- `DESIGN.md` — decision records and rationale.
- `lib/policy.mjs` — pure helpers for change classification and the debt count.
- `tests/policy.test.mjs` — policy tests.
- `scripts/install.mjs` — installs the skill and plugin into a Hermes home or profile.
- `scripts/repro.mjs` — runs the policy tests.
- `skills/pfs/SKILL.md` and references — umbrella skill and current policy references.
- `plugins/pfs/` — plugin manifest and a minimal version tool.

Not implemented yet:

- Full plugin tools for stamping, promotion, hitlists, and ledger edits.
- Pre-write or stamp-time enforcement hooks beyond a scaffold.
- Worldbuild, character, protagonist, and outline workflow references.
- A full fixture vault and end-to-end Hermes install smoke test.

Do not treat the presence of this tree as a working implementation. Use it as the source skeleton; the next increments fill the tools and workflow references.

## Layout

    hermes/
      POLICY.md
      DESIGN.md
      VERSION
      README.md
      lib/
        policy.mjs
      scripts/
        install.mjs
        repro.mjs
      skills/
        pfs/
          SKILL.md
          references/
            router.md
            canon-lifecycle.md
            canon-debt.md
            foundations.md
            quality-checks.md
      plugins/
        pfs/
          plugin.yaml
          __init__.py
      tests/
        policy.test.mjs

## Install

From the repository root:

    node hermes/scripts/install.mjs

The installer copies the skill and plugin into the Hermes home. By default it uses `$HERMES_HOME`, or the platform default (`~/.hermes`, or `%LOCALAPPDATA%\hermes` on Windows). Use `--home <path>` to target a specific home, including a profile home.

The plugin is opt-in. After installing, enable it and restart Hermes:

    hermes plugins enable pfs

The installer does not edit `config.yaml`.

## Reproduce

From the repository root:

    node hermes/scripts/repro.mjs

or:

    npm run hermes:repro

This runs the policy tests. A full clean-room reproduction should also create a temporary Hermes home or profile, install from this tree, copy a fixture vault, and run an end-to-end smoke test. That end-to-end pass is still to be built.

## Design rules

- The policy is the source of truth. If code and policy differ, stop and update the policy.
- Discovery-first by default; plan on demand.
- A stamp makes a version live. An unstamped edit is not live canon.
- The hard stop belongs at stamp time for conflicts with current live canon.
- Corrections are allowed with a note. Retcons are explicit overrides. Superseded-version conflicts are warnings.
- The debt count is the number of standing issues explicitly dismissed without explanation. Silence is pending.
- Tonal and relationship violations are strong warnings with records. The author may override without a reason; record it as unexplained.
- No weighted categories or floating variables.
- The specific power system is optional; reader-parseable power is mandatory.
- The build can use phases; the runtime should not.

## Version

See `VERSION`. Keep the skill, plugin, policy, and tests on the same version line.
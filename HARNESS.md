# Hermes Harness

The Hermes source tree for ProgFantasyStudio lives in `hermes/`.

Start here:

- `hermes/POLICY.md` — canon, publication, debt-count, and quality-check policy.
- `hermes/README.md` — layout, install, reproduction, and status.
- `hermes/skills/pfs/SKILL.md` — the umbrella pfs skill.
- `hermes/plugins/pfs/` — plugin manifest and minimal version tool.

Install from the repository root:

    node hermes/scripts/install.mjs

Then enable the plugin and restart Hermes:

    hermes plugins enable pfs

Reproduce the policy checks:

    node hermes/scripts/repro.mjs

Status: scaffold. The policy, policy helpers, tests, install and repro scripts, skill, and plugin manifest are present. Full plugin tools, hooks, and workflow references are next.
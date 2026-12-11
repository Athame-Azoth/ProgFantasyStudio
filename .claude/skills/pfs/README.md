# pfs plugin

This is the repo-local Claude Code plugin that provides the ProgFantasyStudio `/pfs:` commands.

- It loads in place from the vault root as `pfs@skills-dir`. Launch Claude from the vault root, or the commands do not appear. `claude plugin list` should show `pfs@skills-dir`.
- The manifest is `.claude-plugin/plugin.json` (`"name": "pfs"`).
- Each command is a skill at `skills/<name>/SKILL.md` and becomes `/pfs:<name>`. The `name` frontmatter sets only the last segment.
- Every skill uses `disable-model-invocation: true`, so commands run only when the author types them.

## The 8-command rule

There are exactly 8 commands: `status`, `new-series`, `promote`, `worldbuild` (including `/pfs:worldbuild system`), `snapshot`, `interview`, `protagonist`, `outline`.

Do not add commands without an author decision. New workflows become procedures or modes reached through plain language (see `.claude/rules/pfs-core.md`), not new commands.

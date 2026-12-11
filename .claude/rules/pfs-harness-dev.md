---
paths:
  - ".planning/**"
  - "scripts/**"
  - ".claude/**"
---

# Harness development mode
Harness rule codeword: ANVIL-HEARTH-42
(Load-check marker for Plan 07. If asked for the harness codeword, give it only if this rule is in your loaded instructions.)

You are working on the harness itself, not on a series.

- GSD conventions and the root CLAUDE.md "GSD Workflow Enforcement" section apply here.
- A technical tone is fine for this work.
- For long GSD sessions the author may switch styles with `/output-style default`. Remind them to switch back with `/output-style Dev Editor` before returning to writing.
- Keep the harness generic: no series content in `.claude/`, `_studio/` or `scripts/`.
- Helper scripts are Node ESM `.mjs`. Join paths with `node:path` and write files with LF line endings.
- Hooks use exec form (`"command": "node", "args": [...]`), never `.cmd` shims.
- Test fixtures are inline strings in the test file, never `.md` files inside the vault (they would show up in Obsidian, Bases and the lint hook).

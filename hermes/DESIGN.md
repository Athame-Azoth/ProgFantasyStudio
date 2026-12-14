# Hermes Harness Design Notes

Status: scaffold. These notes record why the Hermes source tree is shaped this way. They are not the runtime policy; `POLICY.md` is.

## D-H1: One umbrella skill, not a command per task

The pfs skill is an umbrella. The router maps requests to procedures. This avoids command sprawl and keeps the class-level skill readable. Workflow-specific procedures can be added as references without changing the entry point.

## D-H2: Draft and live are different states

An edit creates a snapshot, but only a stamp makes a version live. This keeps drafting exploratory and makes publication the commitment point. The hard stop belongs at stamp time, where a new live version would replace current live canon.

## D-H3: Corrections, retcons, and contradictions are different

A correction resolves an inconsistency. A retcon is an explicit override. A contradiction is a new conflict with current live canon. Treating all three the same would block ordinary number fixes or hide intentional retcons.

## D-H4: Superseded versions are history

If the new live version trumps the old, an old version is history. A contradiction with it is a warning, not a hard stop, unless the author treats it as a retcon. The system cannot know what readers remember, so it flags central facts and asks.

## D-H5: The debt count is a count of unexplained dismissals

Weighted categories and floating variables create context rot. A single count of standing issues dismissed without explanation is simpler and more stable. Silence is pending, not a dismiss. Explaining or resolving decrements; dismissing leaves the issue standing. The count is an attention metric, not a quality score or gate.

## D-H6: Qualitative warnings need records, not fake numbers

Tonal whiplash and out-of-genre relationship tension are not reliably quantifiable. The agent should state the contract, the departure, the intended effect, and options. The author may override without a reason; the override is recorded as unexplained and patterns are flagged later. This preserves authorial intent without pretending to have a score.

## D-H7: The foundation is per-series and seeded

A per-series foundation can be seeded from genre and premise, then approved. Mandatory pieces are the load-bearing constraints, protagonist trajectory and current inability, reader-parseable powerscaling, and the genre/tone/relationship contract. Specific power systems and early ceiling demonstrations are optional tools. This supports discovery-first work while keeping progression fantasy legible.

## D-H8: Repo layout and reproducibility

The existing private vault repo already has a GitHub remote. Use it for now, with Hermes source under `hermes/`. Installed skill and plugin copies are generated artifacts, not source. A clean checkout, install, fixture vault, and policy tests define reproduction. LLM prose is not byte-reproducible; the system, tooling, and workflow are. Split into a separate generic harness repo only when sharing or publication requires it.
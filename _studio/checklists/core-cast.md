---
type: gate-checklist
status: canon
schema_version: 1
checklist_prefix: CA
display_name: "Core cast checklist"
---

# Core cast checklist (G4)

Gate items for the G4 Cast gate. A series' G4 is these items plus the [G4] items of each declared facet. G4 is the world's cast and never requires an MC; the MC is derived later with /pfs:protagonist (G5). Items describe a quality, not a count: the author judges them. IDs are stable: never renumber; a retired item keeps its line with (retired).

A canon note covers an item by listing its ID in `covers`, written through /pfs:promote. Only `status: canon` notes count. `node scripts/canon-query.mjs cast --series <slug>` prints COUNT and BASELINE hint lines that help judge CA-03 and CA-05; they never cover an item by themselves.

## Independence

- [ ] CA-01 [G4] Every non-MC full-sheet character (a rival, a mentor, a villain) states a want and a goal that make sense without the MC.
- [ ] CA-02 [G4] A non-MC figure stands at or near the top of the ladder with an agenda of their own.

## Factions

- [ ] CA-03 [G4] Each major faction has at least one named character who acts for it.

## Relationships

- [ ] CA-04 [G4] Relationships run between non-MC characters, not only to the MC.

## Archive

- [ ] CA-05 [G4] Every full-sheet character has a canon baseline snapshot.

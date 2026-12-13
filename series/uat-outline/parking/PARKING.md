# Parking lot

Ideas parked for later. Nothing here is canon, and nothing here counts toward readiness gates or the world-first order. Un-park an idea through `/pfs:promote`.

```base
filters:
  and:
    - file.inFolder("series/uat-outline/parking")
    - 'type == "parking"'
views:
  - type: table
    name: Parked ideas
    order:
      - file.name
      - idea_kind
      - status
      - sources
```

Without Obsidian, the parked ideas are the plain notes in this folder.

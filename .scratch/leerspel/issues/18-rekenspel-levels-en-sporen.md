# 18: Rekenspel levels and the sporen grid

**What to build:** Each spoor gets 4 levels with stricter time limits (3 stars / 2 stars: 15/30 s, 10/20 s, 6/12 s, 4/8 s; a spoor may override them). A ronde with at least 20 of 24 stars passes. Passing level 1 opens level 2 of the spoor and level 1 of the next spoor; passing level 2 or 3 opens the next level. The rekenspel's level screen shows the sporen as rows of 4 levels with locks; anything open can be replayed. Spoor 2 (subtracting up to 10) is added so the grid has a next spoor.

See `SPEC.md` (user stories 72–74, 77; Second version → Stars, Passing).

**Blocked by:** 17 (Rekenspel walking skeleton)

**Status:** done

- [x] The rekenspel module gets the opslag injected (it has none yet), using the speler's `rekenspel` progress
- [x] Time limits per level in the sporen data, overridable per spoor
- [x] Passing at ≥20 of 24 stars from first attempts only
- [x] Opening rules as above, saved in opslag
- [x] Sporen grid screen; end screen shows stars and whether a level opened
- [x] Tests cover passing, the two-way opening from level 1, and that only first attempts count
- [x] pytest checks the sporen data (well-formed, limits decreasing per level)

## Comments

- Instead of the raw opslag, the rekenspel gets `spel.rekenOpslag` (the chosen speler's `rekenspel` part, saved with the one record). See `docs/adr/0002-one-saved-record-owned-by-the-spel-module.md`.
- The end screen offers ▶ into the next level of the same spoor when it just opened; 🏠 in the rekenspel goes back to the sporen.

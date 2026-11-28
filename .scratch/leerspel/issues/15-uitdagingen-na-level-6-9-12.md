# 15: Uitdagingen na level 6, 9 en 12

**What to build:** The other three uitdagingen, each with its own gouden sticker:

- after level 6: short versus long, `a`/`aa`, `e`/`ee`, `o`/`oo`, `u`/`uu`
- after level 9: `s`/`z`, `f`/`v`, `m`/`n`, `g`/`ch`
- after level 12: `ei`/`ij`, `au`/`ou`, `eu`/`ui`, `ie`/`ee`, mixed with all earlier pairs

The one after level 12 needs a "level 12 passed" fact, since there is no level 13 to unlock.

See `SPEC.md` (user stories 54–59; Second version → Uitdagingen).

**Blocked by:** 14 (Uitdaging na level 3)

**Status:** done

- [x] Uitdagingen 2–4 in the woordenlijst, about 20 woorden each, with clear pictures and klanken up to their level
- [x] Passing level 12 is remembered and opens uitdaging 4
- [x] Four distinct gouden stickers with pictures
- [x] Tests cover the level-12 opening rule; pytest covers the new data

## Comments

- No woord in any level has `ou`, so uitdaging 4 practises `au`/`ou` only through `auto` and `ou` as an afleider.
- A speler who passed level 12 before this change has to pass it once more to open uitdaging 4.

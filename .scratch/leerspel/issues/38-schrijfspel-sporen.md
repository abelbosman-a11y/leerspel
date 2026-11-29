# 38: Schrijfspel sporen and levels

**What to build:** The 4 sporen with 4 levels each, as rows like the rekenspel's sporen screen, opening the same way. Spoor 2 without vakjes (the woord grows, ✓ when she thinks it is complete); sporen 3 and 4 with the ABC keyboard (a-z without q, x, y, in alphabet order). Woorden per level from the woordenlijst; tricky woorden (ei/ij, au/ou, g/ch, ending in d) only in spoor 4.

See `SPEC.md` (user stories 107-110; Fifth version → Sporen, Tricky woorden, ABC keyboard, Checking).

**Blocked by:** 37

**Status:** done

- [x] Sporen screen with locks; passing opens like the rekenspel
- [x] Spoor 2 without vakjes, sporen 3-4 with the ABC keyboard
- [x] Tricky woorden only in spoor 4; tests for the woorden per spoor and level

## Comments

- Tricky woorden (only in spoor 4): ei/ij, au/ou, g/ch; ending in d or b; an open syllable (ba-naan, ze-bra, ki-wi); and with single letters also sch. Ordinary levels keep at least 16 woorden, spoor 4 at least 11.
- Checked in Chrome at phone size: sporen screen, spoor 1 (klankenkaart with vakjes), spoor 2 (without), spoor 3 (ABC, 5 letters a row).

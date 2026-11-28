# 17: Rekenspel walking skeleton: one ronde of spoor 1 level 1

**What to build:** Tapping 🔢 starts a ronde of spoor 1 (adding up to 10), level 1. One som at a time in big numbers, big number keys 0–9, ← and ✓. After ✓: right gives ⭐, ⭐⭐ or ⭐⭐⭐ by how fast (no clock shown while thinking); wrong gives no stars and shows the right answer kindly. Sommen answered wrong come back once after the 8, without stars. The end screen shows the stars earned out of 24. A new rekenspel module holds the rules, with opslag, randomness and a clock injected.

See `SPEC.md` (user stories 64–70; Second version → Rekenspel module, Sporen data, Stars, Wrong answers, Answers).

**Blocked by:** 16 (Spel kiezen and opslag version 2)

**Status:** done

- [x] Sporen data file (strict JSON in a script, ADR 0001) with spoor 1 and the default time limits per level
- [x] Rekenspel module: start ronde, type digit, remove digit, ✓, next som, stop, state
- [x] 8 different sommen per ronde, no answer below 0, at most 3 digits typed, ✓ needs a digit
- [x] Stars by time with a fake clock in tests; wrong = 0 stars and the answer; wrong sommen replayed once after the 8, not counted
- [x] 🏠 stops the ronde
- [x] Tests cover all of the above through the module's public interface
- [x] Checked by hand on phone width

## Comments

- The rekenspel module takes no opslag yet: nothing is saved until ticket 18 (opened levels) and 19 (stickers). Ticket 18 adds it.
- Checked at phone width in headless Chrome (390px frame); a real phone check comes with ticket 23.
- `schud` is duplicated in spel.js and rekenspel.js: both are standalone browser scripts without imports.

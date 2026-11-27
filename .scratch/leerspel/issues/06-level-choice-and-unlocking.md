# 06: Level choice and unlocking

**What to build:** After picking themselves, a speler sees all 12 levels. Locked levels are clearly locked; the level they've reached is clearly marked. Level 1 is unlocked for a new speler. Any unlocked level can be played, including easier ones. When a ronde ends with at most 1 fout among the first attempts of its 8 woorden, the next level unlocks and the game continues straight into it. Second tries and the herhaalstapel don't affect unlocking. Replaying a level that wasn't passed costs nothing. The highest unlocked level is saved per speler.

Levels without woorden yet (4–12 until tickets 11 and 12 are done) may show as unavailable even when unlocked.

See `SPEC.md` (user stories 8–11, 39–42; Rules (settled)).

**Blocked by:** 02 (Woordenlijst levels 1–3 and pytest checks), 04 (Herhaalstapel), 05 (Spelers and local storage (opslag))

**Status:** done

- [x] Level screen shows 12 levels; locked ones visibly locked; reached level visibly marked; no reading needed
- [x] A new speler has level 1 unlocked
- [x] Any unlocked level can be chosen
- [x] A ronde with at most 1 fout (first attempts of the 8 woorden) unlocks the next level and the game continues into it
- [x] A ronde with 2 or more fouten doesn't unlock, and nothing is lost
- [x] Herhaalstapel results and second tries don't count towards unlocking
- [x] Highest unlocked level is saved per speler and survives a reload
- [x] Tests cover: a perfect ronde unlocks; a ronde with 2 fouten doesn't; second tries / herhaalstapel don't count; unlock persists through opslag
- [x] Test: two spelers' unlocked levels stay separate (carried over from ticket 05)

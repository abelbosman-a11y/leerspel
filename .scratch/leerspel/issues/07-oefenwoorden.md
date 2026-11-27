# 07: Oefenwoorden

**What to build:** A woord that was a fout becomes an oefenwoord for that speler. At the start of later rondes, up to 3 oefenwoorden (oldest first, from any level the speler played) come first, followed by new woorden from the chosen level, with no woord appearing twice among the 8. Each oefenwoord has a streak: a correct first try raises it, a fout resets it to 0, and at 2 it stops being an oefenwoord. Oefenwoorden are saved per speler.

See `SPEC.md` (user stories 34–38; Rules (settled)).

**Blocked by:** 03 (Wrong tegels and the second try), 05 (Spelers and local storage (opslag))

**Status:** done

- [x] Every fout (first-try wrong) becomes an oefenwoord for that speler (if it wasn't already)
- [x] A ronde opens with at most 3 oefenwoorden, oldest first, from any level
- [x] The rest of the 8 woorden come from the chosen level; no duplicates among the 8
- [x] Correct first try: streak +1; fout: streak reset to 0; at streak 2 the woord is no longer an oefenwoord
- [x] Oefenwoorden and streaks are saved per speler and survive a reload
- [x] Tests cover: oefenwoorden open the next ronde (max 3, any level, oldest first); streak raise/reset; removal after 2 correct first tries in a row; no duplicates in the ronde

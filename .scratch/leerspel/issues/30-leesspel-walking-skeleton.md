# 30: Leesspel walking skeleton

**What to build:** The thinnest playable leesspel, end to end. The spel choice screen becomes a grid with a third tile (a line of text with one word underlined in red). Choosing it starts a ronde of level 1 with a few hand-written verhaaltjes: the verhaaltje is shown large, every word a tap target; a tap puts a frame on a word (another tap moves it, the same word again removes it); ✓ checks the mark. Found: the foutje turns into the right word with the happy animation. A right word marked: it shakes, one more try; a second miss shows the foutje with the right word above it and counts as a fout. Fouten come back once at the end. The end screen shows how the ronde went. A new leesspel module holds the rules (no DOM), tested through its public interface.

See `SPEC.md` (user stories 91–97, 100; Fourth version → Leesspel module, Spel choice, Rondes).

**Blocked by:** none

**Status:** done

- [x] Spel choice grid with the leesspel tile; 🏠 and ← work as in the other spellen
- [x] Tap to mark, ✓ to check; found, try again, missed after two tries
- [x] Fouten come back once at the end of the ronde
- [x] Leesspel module tested through its public interface with a small test set

## Comments

- The leesspel module (`js/leesspel.js`) holds the rules; the screen shows every sentence on its own line, words as buttons; a found foutje turns green into the right word, a missed one is crossed out with the right word above it.
- Played through in Chrome at phone size (390 px) with screenshots: marking, a wiggle on a right word, the second miss, finding, the end screen.
- After review: four level-1 verhaaltjes replaced whose foutje could be read another way or whose sentence did not predict the right word strongly; every foutje now also carries the klanken of both words, for ticket 33's checks. The spel choice grid scrolls. ADR 0002 updated: the third spel came without moving the record out of the spel module.
- The sticker code is now in both the rekenspel and the leesspel module (small, and they may still differ); worth sharing if a fourth spel gets stickers.

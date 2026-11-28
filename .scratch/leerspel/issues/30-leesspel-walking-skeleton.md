# 30: Leesspel walking skeleton

**What to build:** The thinnest playable leesspel, end to end. The spel choice screen becomes a grid with a third tile (a line of text with one word underlined in red). Choosing it starts a ronde of level 1 with a few hand-written verhaaltjes: the verhaaltje is shown large, every word a tap target; a tap puts a frame on a word (another tap moves it, the same word again removes it); ✓ checks the mark. Found: the foutje turns into the right word with the happy animation. A right word marked: it shakes, one more try; a second miss shows the foutje with the right word above it and counts as a fout. Fouten come back once at the end. The end screen shows how the ronde went. A new leesspel module holds the rules (no DOM), tested through its public interface.

See `SPEC.md` (user stories 91–97, 100; Fourth version → Leesspel module, Spel choice, Rondes).

**Blocked by:** none

**Status:** ready-for-agent

- [ ] Spel choice grid with the leesspel tile; 🏠 and ← work as in the other spellen
- [ ] Tap to mark, ✓ to check; found, try again, missed after two tries
- [ ] Fouten come back once at the end of the ronde
- [ ] Leesspel module tested through its public interface with a small test set

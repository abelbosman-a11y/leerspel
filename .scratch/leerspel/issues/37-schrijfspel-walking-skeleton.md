# 37: Schrijfspel walking skeleton

**What to build:** The thinnest playable schrijfspel: a fourth tile on the spel choice screen (`ma_`), spoor 1 level 1 only. The picture, the vakjes, and the klankenkaart below; a tapped klank fills the next vakje, ← removes the last, ✓ checks. Right: the happy animation. Wrong: the wrong places marked, one more try; after the second miss the right woord is shown. Fouten come back once at the end; the end screen. A new schrijfspel module holds the rules (no DOM), tested through its interface. Saved and shared progress as opslag version 5.

See `SPEC.md` (user stories 105, 106, 111, 113; Fifth version → Schrijfspel module, Klankenkaart, Checking, Opslag version 5).

**Blocked by:** none

**Status:** ready-for-agent

- [ ] Spel tile, klankenkaart with vakjes, ←, ✓, marking, second try, fouten once more
- [ ] Opslag version 5 with migration, merge rule and starting over (long press)
- [ ] Tests through the schrijfspel's interface

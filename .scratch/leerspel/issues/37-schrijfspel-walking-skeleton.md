# 37: Schrijfspel walking skeleton

**What to build:** The thinnest playable schrijfspel: a fourth tile on the spel choice screen (`ma_`), spoor 1 level 1 only. The picture, the vakjes, and the klankenkaart below; a tapped klank fills the next vakje, ← removes the last, ✓ checks. Right: the happy animation. Wrong: the wrong places marked, one more try; after the second miss the right woord is shown. Fouten come back once at the end; the end screen. A new schrijfspel module holds the rules (no DOM), tested through its interface. Saved and shared progress as opslag version 5.

See `SPEC.md` (user stories 105, 106, 111, 113; Fifth version → Schrijfspel module, Klankenkaart, Checking, Opslag version 5).

**Blocked by:** none

**Status:** done

- [x] Spel tile, klankenkaart with vakjes, ←, ✓, marking, second try, fouten once more
- [x] Opslag version 5 with migration, merge rule and starting over (long press)
- [x] Tests through the schrijfspel's interface

## Comments

- Built together with tickets 38 and 39. The schrijfspel module (`js/schrijfspel.js`) holds the rules; opslag version 5 adds its progress (migration from 4, merge rule shared with the rekenspel as `voegSporenSamen`, long press to start over).
- After review: the klankenkaart in rows as in class (aa right below a, vowels red, consonants blue); with vakjes each vakje holds one klank and wrong vakjes are marked, without vakjes wrong places are found letter by letter (m + a + a is not marked wrong for maan); ✓ and ← sit in the last row of keys, so it fits an iPhone SE (375 × 667) without scrolling (measured).
- The sticker set and shuffling, copied in three spellen by now, moved to `js/stickerset.js` (ADR 0002 updated).

# 19: Rekenspel stickers and stickerboek

**What to build:** Every finished rekenspel ronde earns one sticker, also when the level wasn't passed, from the rekenspel's own set of about 36 bundled pictures with a different theme (space and vehicles). The rekenspel has its own stickerboek, reached from its level screen, just like the letterspel's.

See `SPEC.md` (user stories 62, 71; Second version → Passing).

**Blocked by:** 18 (Rekenspel levels and the sporen grid)

**Status:** done

- [x] About 36 rekenspel sticker pictures bundled (Fluent Emoji 3D, credited in the README)
- [x] One sticker per finished ronde, preferring ones the speler doesn't have yet; none for a stopped ronde
- [x] Rekenspel stickerboek separate from the letterspel's
- [x] Tests cover awarding and separation; pytest checks every sticker has a picture

## Comments

- The rekenspel stickers live in `img/rekenstickers/`; a pytest check makes sure none is the same picture as a letterspel sticker or a woord.
- Some stickers fit the theme loosely (vlieger, rolschaats, skateboard, telescoop, parachute): things that move or look at the sky.

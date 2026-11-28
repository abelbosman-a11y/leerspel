# 19: Rekenspel stickers and stickerboek

**What to build:** Every finished rekenspel ronde earns one sticker, also when the level wasn't passed, from the rekenspel's own set of about 36 bundled pictures with a different theme (space and vehicles). The rekenspel has its own stickerboek, reached from its level screen, just like the letterspel's.

See `SPEC.md` (user stories 62, 71; Second version → Passing).

**Blocked by:** 18 (Rekenspel levels and the sporen grid)

**Status:** ready-for-agent

- [ ] About 36 rekenspel sticker pictures bundled (Fluent Emoji 3D, credited in the README)
- [ ] One sticker per finished ronde, preferring ones the speler doesn't have yet; none for a stopped ronde
- [ ] Rekenspel stickerboek separate from the letterspel's
- [ ] Tests cover awarding and separation; pytest checks every sticker has a picture

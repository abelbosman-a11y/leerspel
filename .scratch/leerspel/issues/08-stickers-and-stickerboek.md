# 08: Stickers and stickerboek

**What to build:** Every finished ronde (including its herhaalstapel) ends with the speler earning one sticker, a fun animal or other picture from the same bundled picture set, shown with a little celebration. Each speler has their own stickerboek screen, reachable from their home, showing all stickers they've collected. Stickers are saved per speler.

See `SPEC.md` (user stories 31–32; Implementation Decisions → Rewards).

**Blocked by:** 04 (Herhaalstapel), 05 (Spelers and local storage (opslag))

**Status:** ready-for-agent

- [ ] Finishing a ronde (after the herhaalstapel, if any) awards exactly one sticker
- [ ] The end-of-ronde screen shows the new sticker
- [ ] Each speler has a stickerboek showing all their stickers; no reading needed to use it
- [ ] Stickers are saved per speler and survive a reload; spelers' stickerboeken are separate
- [ ] Tests cover: a finished ronde earns a sticker; stickers persist through opslag
- [ ] Test: two spelers' stickers stay separate, also after a reload (carried over from ticket 05)

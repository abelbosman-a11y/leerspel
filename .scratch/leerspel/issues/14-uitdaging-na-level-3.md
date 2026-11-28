# 14: Uitdaging na level 3 (b/d/p)

**What to build:** The first uitdaging, end to end. After level 3 is passed, a special golden tile appears in the level grid between level 3 and level 4. Its woorden all contain `b`, `d` or `p`, and its afleiders are the confusable partners of those klanken (`bad` gets a `p` tegel, `pop` gets `b` and `d`). Finishing it with at most 1 fout earns its own gouden sticker, shown with a gold frame in the stickerboek; with more fouten a normal sticker. Skipping it never blocks level 4.

See `SPEC.md` (user stories 54–60; Second version → Uitdagingen).

**Blocked by:** none

**Status:** ready-for-agent

- [ ] The woordenlijst has an uitdagingen section; uitdaging 1 sits after level 3, has its pairs (`b`/`d`/`p`), its afleider count and about 20 woorden from klanken of levels 1–3, each containing `b`, `d` or `p`
- [ ] Afleiders are the partners of klanken in the woord that aren't in the woord, topped up from the pairs when there are too few
- [ ] The uitdaging opens only once level 3 is passed; level 4 opens exactly as before
- [ ] Herhaalstapel and oefenwoorden work as in a level
- [ ] Gouden sticker at ≤1 fout (always the same one; earning it again adds to its count), normal sticker otherwise
- [ ] Level grid shows the uitdaging as a golden tile with a lock until open; stickerboek shows the gouden sticker with a gold frame (silhouette until earned)
- [ ] Tests cover: twin afleiders; opening rule; ladder not blocked; gold vs normal sticker
- [ ] pytest checks: every uitdaging woord has a klank from its pairs, pictures exist, klanken spell the woord

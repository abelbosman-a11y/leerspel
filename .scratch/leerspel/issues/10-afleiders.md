# 10: Afleiders

**What to build:** In harder levels, extra tegels (afleiders) are shuffled in with the woord's klanken, so the speler has to really know which klanken belong. Each level states how many afleiders it adds: none in levels 1–3, 1 in level 4, increasing to 3 in level 12 per the level ladder. Afleiders are klanken from the same level that don't occur in the woord.

See `SPEC.md` (user story 26; Rules (settled); Level ladder).

**Blocked by:** 02 (Woordenlijst levels 1–3 and pytest checks)

**Status:** ready-for-agent

- [ ] The number of afleiders is part of each level's data (0 for levels 1–3, 1 for level 4, up to 3 for level 12)
- [ ] Afleiders are klanken from the same level that don't occur in the woord
- [ ] Afleiders are shuffled in with the other tegels and look the same
- [ ] Leftover afleiders don't block ✓ (✓ needs all vakjes filled, not all tegels used)
- [ ] An afleider placed in a vakje is checked as wrong for that vakje
- [ ] Tests cover: the right number of afleiders per level; afleiders never occur in the woord; afleiders come from the level's klanken

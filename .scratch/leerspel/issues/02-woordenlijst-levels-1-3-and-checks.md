# 02: Woordenlijst levels 1–3 and pytest checks

**What to build:** Levels 1–3 are fully stocked so rondes there feel varied, and broken woordenlijst entries are caught automatically before a speler ever sees them.

- Level 1: 3 klanken, short vowels (kat, vis, bal, pop)
- Level 2: 3 klanken, long vowels aa/ee/oo/uu (maan, boom, vuur)
- Level 3: 3 klanken, oe/ie/ui/eu/ij/ei (voet, muis, ijs, geit)

Each level gets about 20–30 simple Dutch nouns a 6-year-old knows, each with a bundled Fluent Emoji picture that leaves no doubt about the woord. There's no sound yet, so avoid pictures that could be two words (e.g. *kat*/*poes*), and prefer the word Veilig Leren Lezen uses. Woorden without a fitting picture are left out.

A small Python script with pytest validates the woordenlijst data.

See `SPEC.md` (user stories 43, 51–53; Implementation Decisions → Level ladder, Klanken, Pictures; Testing Decisions → Woordenlijst checks).

**Blocked by:** 01 (Walking skeleton: play one level-1 ronde)

**Status:** ready-for-agent

- [ ] Levels 1, 2 and 3 each contain roughly 20–30 woorden matching their level description
- [ ] Every woord has a bundled picture file that clearly shows that one woord
- [ ] pytest check: every woord's picture file exists
- [ ] pytest check: every woord's klanken joined together spell the woord
- [ ] pytest check: no duplicate woorden
- [ ] pytest check: every level has at least 8 woorden (enough for a ronde)
- [ ] pytest check: levels 1–3 only use the klank patterns they allow (3 klanken; the vowel group of that level)
- [ ] The woordenlijst stays a readable data file, separate from code
- [ ] All checks pass, and a short note explains how to run them

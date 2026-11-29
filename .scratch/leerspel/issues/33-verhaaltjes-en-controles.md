# 33: Verhaaltjes, checks and the overview for the parent

**What to build:** About 15 verhaaltjes per level (about 90) in `data/verhaaltjes.js`, written by the developer to the level table in the spec. Pytest checks: every foutje is in an open Dutch word list kept for the tests (OpenTaal, with its license); it differs from its right word in exactly one klank; each verhaaltje has exactly one foutje (or none, only in level 6, about 1 in 5); the foutje is never the first word of a sentence; sentence lengths per level. An overview page made from the data shows every verhaaltje with its foutje and right word, per level, for the parent to read through.

See `SPEC.md` (user stories 98, 102, 103; Fourth version → Verhaaltjes data, Levels, Foutjes, Overview for the parent).

**Blocked by:** 30 (the data shape)

**Status:** done

- [x] About 90 verhaaltjes over 6 levels, foutjes without a second right answer
- [x] Pytest checks pass, with the word list and its license in the repository
- [x] Overview for the parent, and the parent has read it (ready-for-human step)

## Comments

- 90 verhaaltjes, 15 per level. The parent said he trusts them, so his read-through is not a step; the overview `docs/verhaaltjes.md` is there for when he wants it. A reviewer read all 90 and about 20 were replaced: second sensible readings (*De koe zegt moe*), contexts that don't predict the right word, foutjes that sound like the right word (*rad/rat*, *zus/sus*), lookalikes in levels 1-2, non-b/d swaps in level 6, and foutjes used more than once.
- Checks (test/test_verhaaltjes.py): sentence count per level, short sentences and words in levels 1-2, the foutje never the first word, exactly one klank different with every part a real klank, no swaps that sound the same (d/t at the end, s/z at the start, ei/ij, au/ou, g/ch), both words in the OpenTaal list, only level 6 may have no foutje, and the overview up to date.
- s/z pairs are rare in real Dutch words; there is hardly any in the set.
- Long verhaaltjes (5 sentences) get slightly smaller letters, so most sentences fit on one line on a phone.
- The parent asked for 4 times as many verhaaltjes, so she doesn't learn where the foutjes are: ticket 36.

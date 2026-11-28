# 33: Verhaaltjes, checks and the overview for the parent

**What to build:** About 15 verhaaltjes per level (about 90) in `data/verhaaltjes.js`, written by the developer to the level table in the spec. Pytest checks: every foutje is in an open Dutch word list kept for the tests (OpenTaal, with its license); it differs from its right word in exactly one klank; each verhaaltje has exactly one foutje (or none, only in level 6, about 1 in 5); the foutje is never the first word of a sentence; sentence lengths per level. An overview page made from the data shows every verhaaltje with its foutje and right word, per level, for the parent to read through.

See `SPEC.md` (user stories 98, 102, 103; Fourth version → Verhaaltjes data, Levels, Foutjes, Overview for the parent).

**Blocked by:** 30 (the data shape)

**Status:** ready-for-agent

- [ ] About 90 verhaaltjes over 6 levels, foutjes without a second right answer
- [ ] Pytest checks pass, with the word list and its license in the repository
- [ ] Overview for the parent, and the parent has read it (ready-for-human step)

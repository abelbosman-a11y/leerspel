# 36: Four times as many verhaaltjes, and new ones first

**What to build:** So that she doesn't remember where the foutjes are (and stops reading), the leesspel gets about 60 verhaaltjes per level (about 360), written and checked like the first 90, and each level read through critically by a reviewer. The leesspel also remembers per speler which verhaaltjes she has had, and picks the ones she hasn't seen first; once a level is all seen, the ones seen longest ago come back first. What she has seen is shared with the gezin like the rest of her progress.

See `SPEC.md` (Fourth version → Verhaaltjes data, Rondes) and ticket 33.

**Blocked by:** 33

**Status:** done

- [x] About 60 verhaaltjes per level, passing the checks of ticket 33, each level reviewed
- [x] New verhaaltjes first, then the ones seen longest ago; tested through the leesspel's interface
- [x] What she has seen is saved and merged with the gezin

## Comments

- 360 verhaaltjes, 60 per level. Three reviewers read the 270 new ones (two levels each); about 40 were replaced or changed (second sensible readings, e/i swaps in levels 1-2, words not for a child such as "kreng" and "bier", non-standard spelling such as "douw").
- No foutwoord is used more than 3 times. s/z pairs are almost impossible without sounding the same, so levels 5-6 are mostly b/d and p/b; about a third of level 5's new ones are b/d.
- Each verhaaltje's id is a hash of its text. What she has read is saved per speler (also when a ronde is stopped halfway) and merged with the gezin (latest time per id).

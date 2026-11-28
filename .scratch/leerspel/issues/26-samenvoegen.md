# 26: Merging two records

**What to build:** A new gezin module (no DOM code) with the merge rules as one pure function: two saved records in, one merged record out. Spelers matched by id, and on the first link also by the same name and dier (keeping the gezin's id). Deleted stays deleted. Per spel, the side started over more often wins entirely; otherwise the highest level per spoor or letterspel, "level 12 passed" if either has it, per sticker the highest count, oefenwoorden from the side with the latest finished ronde.

See `SPEC.md` (user stories 84, 87, 88; Third version → Merging) and `docs/adr/0003`.

**Blocked by:** 25

**Status:** ready-for-agent

- [ ] Merging never lowers a level and takes the highest sticker count
- [ ] Merging a record with itself or in either order gives the same result
- [ ] Started-over beats more progress; a deleted speler stays deleted
- [ ] First link merges spelers with the same name and dier

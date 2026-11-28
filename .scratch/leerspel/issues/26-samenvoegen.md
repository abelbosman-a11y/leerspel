# 26: Merging two records

**What to build:** A new gezin module (no DOM code) with the merge rules as one pure function: two saved records in, one merged record out. Spelers matched by id, and on the first link also by the same name and dier (keeping the gezin's id). Deleted stays deleted. Per spel, the side started over more often wins entirely; otherwise the highest level per spoor or letterspel, "level 12 passed" if either has it, per sticker the highest count, oefenwoorden from the side with the latest finished ronde.

See `SPEC.md` (user stories 84, 87, 88; Third version → Merging) and `docs/adr/0003`.

**Blocked by:** 25

**Status:** done

- [x] Merging never lowers a level and takes the highest sticker count
- [x] Merging a record with itself or in either order gives the same result
- [x] Started-over beats more progress; a deleted speler stays deleted
- [x] First link merges spelers with the same name and dier

## Comments

- `voegSamen(gezin, apparaat, { koppelen })` in `js/gezin.js`. Either order gives the same progress, but not the same order of spelers and stickers: ticket 27 should compare by content when deciding whether a write is needed.
- When koppelen matches a device speler to a gezin speler, the device's old id goes into `verwijderd`, so merging the device's old record again can't bring a second Sam.
- Same child = same dier and the same name apart from capitals.
- If the gezin deleted a speler and a device that links later still has that child, the device's speler is kept as a new speler (its id was never deleted). Accepted.
- The record version and the list of spellen come from the spel module; loading gezin.js fails if a spel has no merge rule.

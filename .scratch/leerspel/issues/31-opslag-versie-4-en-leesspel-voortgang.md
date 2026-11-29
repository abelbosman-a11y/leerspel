# 31: Opslag version 4: leesspel progress, saved and shared

**What to build:** The leesspel's progress is saved per speler and shared with the gezin. The record moves to version 4: every speler gets a `leesspel` part (highest level, stickers) and an "opnieuw begonnen" count for it; version-3 records are migrated on load (backup first), and the gezin's record is migrated when read. The merge rules get a leesspel rule (highest level, highest sticker count; started over wins). Starting the leesspel over works with the long press on its tile, like the other spellen.

See `SPEC.md` (user story 104; Fourth version → Opslag version 4) and `docs/adr/0002`, `docs/adr/0003`.

**Blocked by:** 30

**Status:** done

- [x] Version-3 records migrate to version 4 without losing anything, also the gezin's record when read
- [x] The leesspel merges like the rekenspel; starting it over wins
- [x] An older device that meets a version-4 record stops sharing without losing anything
- [x] Long press on the leesspel tile starts it over (parent confirmation)

## Comments

- Version 4 adds `leesspel` and `opnieuwBegonnen.leesspel`; `naarHuidigeVersie` (js/spel.js) brings a version-3 gezin record up to date inside `voegSamen`, and a version newer than the game knows is refused, so an older device stops sharing without changing anything.

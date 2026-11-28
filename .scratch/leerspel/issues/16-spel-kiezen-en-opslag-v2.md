# 16: Spel kiezen and opslag version 2

**What to build:** After choosing the speler, a new screen with two big buttons: 🔤 letterspel and 🔢 rekenspel. 🏠 returns to it. Progress becomes per spel: the saved record moves to version 2, and a version-1 record (Sam's current progress) is migrated into her letterspel progress on load, after keeping a backup under a separate key. The rekenspel button may lead to an empty placeholder until ticket 17.

See `SPEC.md` (user stories 61–63; Second version → Spel choice, Opslag version 2).

**Blocked by:** 14 (Uitdaging na level 3), so the migration includes the uitdaging progress

**Status:** done

- [x] Spel-keuze screen between speler choice and the level grid
- [x] Opslag record version 2 with progress per spel per speler
- [x] A version-1 record migrates with nothing lost (levels, `laatsteLevelGehaald`, oefenwoorden with streaks, stickers including gouden stickers) and the original is backed up
- [x] Letterspel plays exactly as before
- [x] Tests cover the migration from a realistic version-1 record and that the two spellen keep separate progress

## Comments

- The rekenspel button is shown greyed out until ticket 17; the rekenspel progress is an empty `{}` that ticket 17 fills in.
- If the backup of the old record cannot be written, the game plays without saving that session instead of overwriting it.

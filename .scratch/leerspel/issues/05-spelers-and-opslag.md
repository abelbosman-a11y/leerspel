# 05: Spelers and local storage (opslag)

**What to build:** The game opens on a start screen with a big button per speler, showing their name and chosen animal picture. A "+" button lets a parent add a speler by typing a name and choosing an animal. A long press on a speler, followed by a confirmation, deletes them. Tapping a speler starts playing as that speler. Each speler's progress is their own, and everything survives closing and reopening the page on the same device.

The opslag version 1 stores all spelers and their progress in the browser's local storage as one versioned record, so it can be migrated later (and replaced by e.g. Firebase behind the same interface without changes to the spel module).

See `SPEC.md` (user stories 1–7; Implementation Decisions → Opslag, Speler data).

**Blocked by:** 01 (Walking skeleton: play one level-1 ronde)

**Status:** done

- [x] Start screen shows one large button per speler with name and animal picture
- [x] "+" adds a speler: type a name, choose an animal picture
- [x] Long press + confirmation deletes a speler; a single tap never deletes
- [x] A speler record holds id, name, animal picture, and room for progress (highest unlocked level, oefenwoorden with streak, stickers)
- [x] All data is saved in local storage as one versioned record and reloaded on start
- [x] Spelers' progress is kept separate
- [x] Works when the page is opened from the local file system
- [x] Tests cover: progress survives a "reload" (new spel instance on the same opslag); two spelers' progress stays separate. The separation test moves to tickets 06 and 08, once there is progress to compare.

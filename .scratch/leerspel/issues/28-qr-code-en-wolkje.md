# 28: QR code, ☁️ status and syncing during play

**What to build:** The parent screen shows the link as a QR code (small MIT-licensed library kept in the repository, credited in the README), so linking is: scan with the camera, tap. Syncing also happens after every finished ronde, after adding or deleting a speler or starting a spel over, and when the device comes back online; other devices' progress shows up the next time the spelers screen is shown, never during a ronde. The ☁️ shows shared or not yet shared (with a stripe).

See `SPEC.md` (user stories 82, 85, 86, 88; Third version → Linking, When it syncs, Offline).

**Blocked by:** 27

**Status:** ready-for-agent

- [ ] QR code on the parent screen opens the link when scanned with a phone camera
- [ ] Sync after rondes, speler changes, starting over, and coming back online
- [ ] Without internet the game plays on and the ☁️ shows "not yet shared"; it catches up when online
- [ ] Checked by hand on the phone and the laptop at the same time

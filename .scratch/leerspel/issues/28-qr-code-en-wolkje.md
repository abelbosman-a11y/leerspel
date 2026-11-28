# 28: QR code, ☁️ status and syncing during play

**What to build:** The parent screen shows the link as a QR code (small MIT-licensed library kept in the repository, credited in the README), so linking is: scan with the camera, tap. Syncing also happens after every finished ronde, after adding or deleting a speler or starting a spel over, and when the device comes back online; other devices' progress shows up the next time the spelers screen is shown, never during a ronde. The ☁️ shows shared or not yet shared (with a stripe).

See `SPEC.md` (user stories 82, 85, 86, 88; Third version → Linking, When it syncs, Offline).

**Blocked by:** 27

**Status:** ready-for-human (only the check on a real phone and laptop together is left)

- [x] QR code on the parent screen opens the link when scanned with a phone camera
- [x] Sync after rondes, speler changes, starting over, and coming back online
- [x] Without internet the game plays on and the ☁️ shows "not yet shared"; it catches up when online
- [ ] Checked by hand on the phone and the laptop at the same time

## Comments

- Every save on the device is shared about a second later (only if something is not shared yet), so a finished ronde, a new or deleted speler and starting over all reach the gezin without the screen code having to remember it. Also on showing the spelers screen, coming back online, and the game coming back to the front.
- Checked in Chrome with two separate browser profiles and a pretend Firestore: a speler deleted on the phone disappears on the open laptop when it comes back to the front. The QR code on the parent screen was read back with OpenCV: it holds exactly the link.
- A sync never redraws the new-speler form (it would wipe the typed name) or the screen under a parent window.

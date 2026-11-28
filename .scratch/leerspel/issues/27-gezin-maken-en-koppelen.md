# 27: Make a gezin and link a device

**What to build:** The first end-to-end slice of playing on more devices. On the online address, a long press on a small ☁️ on the spelers screen opens a parent screen with "Op meer apparaten spelen". That makes a gezinscode, writes the record to Firestore and shows the link (`#gezin=<code>`). Opening the link on another device stores the code, clears it from the address bar, merges both records and saves the result on both sides. Syncs when the game opens (read, merge, write only if unchanged, else start again). The sync is tested with an injected fake Firestore.

See `SPEC.md` (user stories 81–84; Third version → Gezin, Talking to Firebase, Linking, When it syncs) and `docs/adr/0003`.

**Blocked by:** 24, 26

**Status:** done

- [x] ☁️ (long press) → parent screen → "Op meer apparaten spelen" makes the gezin and shows the link
- [x] Opening the link links the device and merges its progress; the code is gone from the address bar
- [x] Sync on opening the game, with a conditional write that retries when another device wrote first
- [x] No ☁️ on the local `index.html`
- [x] Checked with two browsers against the real Firestore

## Comments

- `maakGezinsSync` and `maakFirestoreWolk` in `js/gezin.js`; the spel module got `record()` and `neemOver()` (it still owns the record, ADR 0002). Tested with a pretend database (`test/gezin.test.js`) and a pretend `fetch` (`test/firestore.test.js`).
- Checked in Chrome with two separate browser profiles and a pretend Firestore in between, through the real buttons: the phone opening the link gets the laptop's spelers, its own Sam becomes one Sam with the highest level, the code leaves the address bar, and the laptop gets everything on its next opening.
- After review: matching by name and dier stays on until a device has merged with a record already in the gezin, also on the device that made it (a gezin made offline could otherwise give two Sams). Progress from other devices is only taken over on screens outside a ronde (not on the end screen); a speler deleted elsewhere sends the screen back to the spelers.
- Opening the link of another gezin moves the device to that gezin (its progress goes along). Not asked for either way; accepted.
- Checked on the live address with the real Firestore, two separate Chrome profiles, through the real buttons: linking, one Sam with the highest level, and a deletion on the phone reaching the open laptop.

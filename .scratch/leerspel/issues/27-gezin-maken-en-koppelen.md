# 27: Make a gezin and link a device

**What to build:** The first end-to-end slice of playing on more devices. On the online address, a long press on a small ☁️ on the spelers screen opens a parent screen with "Op meer apparaten spelen". That makes a gezinscode, writes the record to Firestore and shows the link (`#gezin=<code>`). Opening the link on another device stores the code, clears it from the address bar, merges both records and saves the result on both sides. Syncs when the game opens (read, merge, write only if unchanged, else start again). The sync is tested with an injected fake Firestore.

See `SPEC.md` (user stories 81–84; Third version → Gezin, Talking to Firebase, Linking, When it syncs) and `docs/adr/0003`.

**Blocked by:** 24, 26

**Status:** ready-for-agent

- [ ] ☁️ (long press) → parent screen → "Op meer apparaten spelen" makes the gezin and shows the link
- [ ] Opening the link links the device and merges its progress; the code is gone from the address bar
- [ ] Sync on opening the game, with a conditional write that retries when another device wrote first
- [ ] No ☁️ on the local `index.html`
- [ ] Checked with two browsers against the real Firestore

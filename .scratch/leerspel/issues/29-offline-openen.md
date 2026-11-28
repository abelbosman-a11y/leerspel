# 29: Open the online game without internet

**What to build:** A service worker keeps the game's files (pages, scripts, data, pictures, font), so the online address opens without internet once it has been opened before. A new version is picked up the next time the game is opened with internet. Calls to Firestore are never cached.

See `SPEC.md` (user story 89; Third version → Offline opening).

**Blocked by:** none

**Status:** ready-for-human (only the checks on the phone are left)

- [x] The online game opens and plays in flight mode after one visit
- [ ] After pushing an update, the new version shows up on the next opening with internet
- [x] The local `index.html` keeps working (no service worker on `file://`)

## Comments

- `serviceworker.js` asks the network first and only uses its copy when that fails, so an update shows up on the next opening with internet. The list of files is `data/bestanden.js`, made by `tools/bestandenlijst.py`; pytest fails when it is out of date.
- After review: the network gets 3 seconds before the copy is used (a weak connection in the car would otherwise keep the game from opening), requests skip the browser's HTTP cache so an update shows at once, and files are kept one by one so one failed download doesn't leave the copy empty.
- Checked with Chrome through a local server: after one visit, with the server stopped, the game starts and pictures load (281 files kept). Still to check by hand on the phone: flight mode, and that an update shows up.

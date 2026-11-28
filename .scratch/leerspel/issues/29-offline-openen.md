# 29: Open the online game without internet

**What to build:** A service worker keeps the game's files (pages, scripts, data, pictures, font), so the online address opens without internet once it has been opened before. A new version is picked up the next time the game is opened with internet. Calls to Firestore are never cached.

See `SPEC.md` (user story 89; Third version → Offline opening).

**Blocked by:** none

**Status:** ready-for-agent

- [ ] The online game opens and plays in flight mode after one visit
- [ ] After pushing an update, the new version shows up on the next opening with internet
- [ ] The local `index.html` keeps working (no service worker on `file://`)

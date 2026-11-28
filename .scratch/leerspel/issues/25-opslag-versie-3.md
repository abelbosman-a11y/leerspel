# 25: Opslag version 3

**What to build:** The saved record moves to version 3 so two devices can be merged later: speler ids become random strings instead of a counter, the record keeps the ids of deleted spelers, and each speler keeps per spel how often it was started over. The letterspel also remembers when its last ronde finished (for picking oefenwoorden when merging). A version-2 record is migrated on load, after keeping a backup as in ticket 16. Nothing changes for the speler.

See `SPEC.md` (Third version → Opslag version 3) and `docs/adr/0003`.

**Blocked by:** none

**Status:** ready-for-agent

- [ ] New spelers get random string ids (from injected randomness in tests)
- [ ] Deleting a speler keeps its id in the record; starting a spel over raises that spel's count
- [ ] A version-2 record migrates without losing anything, with a backup first
- [ ] Tests through the spel module's public interface

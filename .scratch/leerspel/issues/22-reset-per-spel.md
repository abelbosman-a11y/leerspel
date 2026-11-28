# 22: Reset one spel for one speler

**What to build:** A parent can start one spel over for one speler. On the spel-keuze screen, a long press on a spel button asks (in Dutch) whether to start that spel over for this speler. Confirming clears that spel's progress (levels, oefenwoorden, stickers); the other spel and other spelers stay untouched.

See `SPEC.md` (user stories 78–79; Second version → Reset).

**Blocked by:** 16 (Spel kiezen and opslag version 2)

**Status:** ready-for-agent

- [ ] Long press plus confirmation, like deleting a speler; a short tap just opens the spel
- [ ] Reset clears only that spel for that speler, and is saved
- [ ] Tests cover that the other spel and other spelers are untouched

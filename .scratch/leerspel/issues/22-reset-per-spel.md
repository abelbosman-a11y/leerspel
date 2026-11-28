# 22: Reset one spel for one speler

**What to build:** A parent can start one spel over for one speler. On the spel-keuze screen, a long press on a spel button asks (in Dutch) whether to start that spel over for this speler. Confirming clears that spel's progress (levels, oefenwoorden, stickers); the other spel and other spelers stay untouched.

See `SPEC.md` (user stories 78–79; Second version → Reset).

**Blocked by:** 16 (Spel kiezen and opslag version 2)

**Status:** done

- [x] Long press plus confirmation, like deleting a speler; a short tap just opens the spel
- [x] Reset clears only that spel for that speler, and is saved
- [x] Tests cover that the other spel and other spelers are untouched

## Comments

- Found while checking in the browser: the click after a long press also opened the spel. Tap and long press are now wired together by `bijTikOfLangIndrukken`, so the order can no longer go wrong (also for the speler buttons).
- Starting the rekenspel over does not stop a rekenspel ronde that is going on; that cannot happen today, because starting over is only possible from the spel-keuze screen.

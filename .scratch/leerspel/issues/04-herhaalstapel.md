# 04: Herhaalstapel

**What to build:** After the 8 woorden of a ronde, the woorden that were a fout in this ronde are played once more (the herhaalstapel), straight away, while they're fresh. The herhaalstapel is played exactly once: getting a woord wrong again there doesn't add it back. Then the ronde ends. A ronde without fouten ends right after the 8th woord.

See `SPEC.md` (user stories 29–30; Rules (settled)).

**Blocked by:** 03 (Wrong tegels and the second try)

**Status:** ready-for-agent

- [ ] After the 8th woord, each fout from this ronde is played once more
- [ ] The herhaalstapel contains exactly this ronde's fouten, no more and no fewer
- [ ] The herhaalstapel is played once and never repeats, whatever the outcome
- [ ] The wrong-tegel / second-try behaviour also applies during the herhaalstapel
- [ ] The progress indicator makes it clear the speler is in the extra part of the ronde
- [ ] Tests cover: the herhaalstapel equals the fouten; it is played once; a perfect ronde has no herhaalstapel

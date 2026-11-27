# 03: Wrong tegels and the second try

**What to build:** When a speler presses ✓ and the woord is wrong, the tegels in the wrong vakjes turn red and go back to the pool while the correct ones stay in place, and the speler gets one more try. If the second ✓ is also wrong, the correct woord is shown in a friendly way and the game moves on. A woord whose first ✓ was wrong counts as a fout for the ronde. Nothing in the game ever feels like failing: no buzzer, no score going down, no "fout" message.

Because tegels carry klanken, two identical tegels (e.g. two `p` tegels) are interchangeable: correctness compares the klank in each vakje, not which tegel was used.

See `SPEC.md` (user stories 18, 21, 23–25; Rules (settled)).

**Blocked by:** 01 (Walking skeleton: play one level-1 ronde)

**Status:** ready-for-agent

- [ ] A wrong first ✓ marks exactly the wrong vakjes, returns those tegels, and keeps correct tegels in place
- [ ] The speler can refill and press ✓ again
- [ ] A wrong second ✓ shows the correct woord in a friendly way, then the game continues to the next woord
- [ ] A woord is recorded as a fout if (and only if) its first ✓ was wrong, even if the second try is right
- [ ] Identical klanken are interchangeable when checking
- [ ] No negative feedback (no buzzer, no score loss, no fail text)
- [ ] Tests (through the spel module's public interface) cover: wrong vakjes marked, correct ones kept; second-try success still a fout; shown-correct after two wrong tries; interchangeable identical klanken

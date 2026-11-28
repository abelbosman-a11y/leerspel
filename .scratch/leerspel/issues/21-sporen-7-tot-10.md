# 21: Sporen 7 to 10

**What to build:** Four more sporen:

7. sommen with a gap (`4 + _ = 9`); she types the missing number
8. adding three numbers (`3 + 2 + 4`)
9. tens up to 100 (`30 + 40`, `70 − 20`)
10. dividing by the tables of 1, 2, 5 and 10 (`10 : 2`), always without remainder

See `SPEC.md` (user story 75; Second version → Sporen data).

**Blocked by:** 20 (Sporen 3 to 6)

**Status:** done

- [x] The som screen can show a gap and three numbers
- [x] Every generated som fits its rule, no answer below 0, division always exact
- [x] Tests cover the rule per spoor

## Comments

- Every som now carries a `regel` (numbers, tekens, `=` and a `?` for the answer); the screen draws the answer box where the `?` is, so a gap can sit in the middle.
- In the sporen grid the gap shows as `4+?=9`; while playing it is the dashed answer box.

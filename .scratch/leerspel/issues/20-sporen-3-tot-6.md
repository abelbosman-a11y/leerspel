# 20: Sporen 3 to 6

**What to build:** Four more sporen, each made from rules in the sporen data:

3. adding and subtracting up to 20 without crossing ten (`13 + 4`, `18 − 5`)
4. crossing ten (`8 + 5`, `14 − 6`)
5. the tables of 1, 2, 5 and 10 (`3 × 5`)
6. the other tables

See `SPEC.md` (user story 75; Second version → Sporen data).

**Blocked by:** 18 (Rekenspel levels and the sporen grid)

**Status:** done

- [x] Sommen generated per spoor with the injected randomness, no answer below 0, no som twice in a ronde
- [x] Each spoor can produce at least 8 different sommen
- [x] Tests cover, per spoor, that every generated som fits its rule (e.g. spoor 3 never crosses ten, spoor 4 always does)

## Comments

- Spoor 3 uses a teen (11 to 19) and a single digit; `10 + 5` and sommen reaching exactly 20 are left out on purpose.
- The som scales with the screen width so the widest one, `10 × 10 = 100`, fits a small phone.

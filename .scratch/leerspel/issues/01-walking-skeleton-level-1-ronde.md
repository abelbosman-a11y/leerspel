# 01: Walking skeleton: play one level-1 ronde

**What to build:** Opening the game's page straight from disk (no installation, no server, no internet) starts a ronde of 8 different level-1 woorden. For each woord the speler sees a big picture, one empty vakje per klank, and the woord's klanken as shuffled tegels. Tapping a tegel puts it in the first empty vakje; tapping a placed tegel sends it back. ✓ can only be pressed when every vakje is filled. A correct woord gets a happy animation and the game moves on to the next woord; a visible indicator shows how far the speler is in the ronde. After the 8th woord a simple end screen appears.

This ticket lays the foundation every later ticket builds on, so it also establishes the module boundaries from the spec: a spel module (all rules and state, no browser code), an opslag interface (in-memory version only for now), a woordenlijst data file (separate from code, readable), a thin scherm layer, and randomness passed in from outside. Start the woordenlijst with a handful of level-1 woorden (enough for a ronde) using bundled Microsoft Fluent Emoji (3D) pictures. Wrong answers are handled in ticket 03; for now a wrong ✓ may simply do nothing visible.

See `SPEC.md` (user stories 12–17, 20–22, 27–28, 44–50; Implementation Decisions; Testing Decisions) and `GLOSSARY.md`.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] The game opens and plays by opening the page from the local file system in a browser, with no build step and no network access
- [x] Plain HTML, CSS and JavaScript, no framework
- [x] A ronde has 8 woorden from level 1, with no woord appearing twice
- [x] Each woord shows its picture, one vakje per klank, and its klanken as shuffled lowercase tegels (multi-letter klanken are one tegel)
- [x] Tapping a tegel fills the first empty vakje; tapping a placed tegel returns it
- [x] ✓ is disabled/rejected while any vakje is empty
- [x] A correct woord shows a happy animation and advances; a progress indicator shows position in the ronde
- [x] Portrait phone layout first, also usable with a mouse; large tap targets; a child-friendly font with single-storey `a` and `g`; no text needed to play, any text in Dutch
- [x] The spel module contains no browser/DOM code and takes opslag and randomness from outside
- [x] Node's built-in test runner is set up; tests drive the spel module through its public interface with an in-memory opslag and a fixed randomness source
- [x] Tests cover: a ronde has 8 distinct woorden; placing/removing tegels; ✓ rejected while vakjes are empty; a correct woord is accepted and the ronde advances
- [x] Picture files are bundled locally (MIT-licensed Fluent Emoji) and the license is included

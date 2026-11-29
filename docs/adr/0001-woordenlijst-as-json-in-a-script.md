# 0001: Data files are JSON wrapped in a script

**Status:** accepted (2026-11-27)

## Context

The spec says the woordenlijst is "a plain data file, separate from code", and the game must run by opening `index.html` straight from disk (`file://`). Browsers block `fetch()` of local files from a `file://` page, so a separate `.json` file can't be loaded there.

## Decision

Every data file in `data/` contains one statement, `var NAAM = ...;`, whose value is strict JSON (double quotes, no comments, no trailing commas). The page loads it with a plain `<script>` tag. So far: `data/woordenlijst.js` (`var WOORDENLIJST = { ... };`), `data/stickers.js` (`var STICKERS = [ ... ];`), `data/sporen.js` (`var SPOREN = { ... };`) `data/rekenstickers.js` (`var REKENSTICKERS = [ ... ];`), `data/firebase.js` (`var FIREBASE = { ... };`, the Firebase project of the gezinnen), `data/verhaaltjes.js` (`var VERHAALTJES = { ... };`, the leesspel), `data/leesstickers.js` (`var LEESSTICKERS = [ ... ];`), `data/schrijfstickers.js` (`var SCHRIJFSTICKERS = [ ... ];`) and `data/bestanden.js` (`var BESTANDEN = [ ... ];`, the files the service worker keeps for offline play; made by `tools/bestandenlijst.py` and loaded by the service worker with `importScripts`, not by the page).

Anything else that reads the data (the pytest checks) takes the text from the first `{` to the last `}` (or `[` to `]` for a list) and parses it as JSON.

## Consequences

- The game works from `file://` and, unchanged, on GitHub Pages.
- The data stays readable and machine-checkable. It must stay strict JSON: no comments or JavaScript expressions inside the braces.
- If the game is ever only served over HTTP, this can become a real `.json` file loaded with `fetch()`.

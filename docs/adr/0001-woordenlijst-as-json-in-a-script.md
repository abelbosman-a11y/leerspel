# 0001: The woordenlijst is JSON wrapped in a script

**Status:** accepted (2026-11-27)

## Context

The spec says the woordenlijst is "a plain data file, separate from code", and the game must run by opening `index.html` straight from disk (`file://`). Browsers block `fetch()` of local files from a `file://` page, so a separate `.json` file can't be loaded there.

## Decision

`data/woordenlijst.js` contains one statement, `var WOORDENLIJST = { ... };`, whose body is strict JSON (double quotes, no comments, no trailing commas). The page loads it with a plain `<script>` tag.

Anything else that reads the data (the pytest checks) takes the text from the first `{` to the last `}` and parses it as JSON.

## Consequences

- The game works from `file://` and, unchanged, on GitHub Pages.
- The data stays readable and machine-checkable. It must stay strict JSON: no comments or JavaScript expressions inside the braces.
- If the game is ever only served over HTTP, this can become a real `.json` file loaded with `fetch()`.

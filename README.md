# Woorden bouwen (Leerspel)

A Dutch spelling game for groep 3: see a picture, build the word from klank-tegels.
See `SPEC.md` for what it does and `GLOSSARY.md` for the words we use.

## Play

Open `index.html` in a browser (double-click it). No installation or internet needed.

## Test

The spel module (all game rules) is tested with Node's built-in test runner:

    npm test

Node is only needed for the tests, not for playing.

The woordenlijst (`data/woordenlijst.js`) is checked with pytest: every woord has a
picture, its klanken spell the woord, no duplicates, enough woorden per level, and
the early levels only use their own klank patterns:

    python -m pytest test

## Credits

- Pictures (woorden, dieren, stickers, gouden stickers and rekenstickers): [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji), MIT license (`img/LICENSE-fluentui-emoji.txt`).
- Font: [Andika](https://software.sil.org/andika/) by SIL International, SIL Open Font License (`fonts/OFL.txt`).

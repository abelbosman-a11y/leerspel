"""Writes data/bestanden.js: every file the game needs, so the service worker can keep a copy
for opening the online game without internet.

Run after adding or removing a file:  python tools/bestandenlijst.py
(test/test_bestanden.py fails when the list is out of date.)
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIJST = ROOT / "data" / "bestanden.js"
PATRONEN = ["index.html", "css/*.css", "data/*.js", "js/*.js", "fonts/*.ttf", "img/**/*.png"]


def bestanden(root=ROOT):
    gevonden = set()
    for patroon in PATRONEN:
        gevonden.update(f.relative_to(root).as_posix() for f in root.glob(patroon) if f.is_file())
    return sorted(gevonden)


def tekst(root=ROOT):
    return (
        "// Every file the game needs offline, for the service worker (serviceworker.js).\n"
        "// Made by tools/bestandenlijst.py; run it again after adding or removing a file.\n"
        "var BESTANDEN = " + json.dumps(bestanden(root), indent=2) + ";\n"
    )


if __name__ == "__main__":
    LIJST.write_text(tekst(), encoding="utf-8", newline="\n")
    print(f"{len(bestanden())} bestanden in {LIJST.relative_to(ROOT)}")

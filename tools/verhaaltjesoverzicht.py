"""Writes docs/verhaaltjes.md: every verhaaltje of the leesspel with its foutje and the right
word, per level, for the parent to read through.

Run after changing data/verhaaltjes.js:  python tools/verhaaltjesoverzicht.py
(test/test_verhaaltjes.py fails when the overview is out of date.)
"""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "verhaaltjes.js"
OVERZICHT = ROOT / "docs" / "verhaaltjes.md"
LEESTEKENS = re.compile(r"[.,!?:;]+$")


def lees():
    tekst = DATA.read_text(encoding="utf-8")
    return json.loads(tekst[tekst.index("{"):tekst.rindex("}") + 1])


def toon(v):
    """The verhaaltje with the foutje in bold and the right word after it: **kas** (kat)."""
    zinnen = list(v["zinnen"])
    f = v["foutje"]
    if f:
        woorden = zinnen[f["zin"]].split(" ")
        woord = woorden[f["woord"]]
        leesteken = LEESTEKENS.search(woord)
        kaal = LEESTEKENS.sub("", woord)
        woorden[f["woord"]] = f"**{kaal}** ({f['goed']})" + (leesteken.group(0) if leesteken else "")
        zinnen[f["zin"]] = " ".join(woorden)
    return " ".join(zinnen) + ("" if f else " *(geen foutje: alles klopt)*")


def tekst():
    regels = [
        "# Verhaaltjes van het leesspel",
        "",
        "Made from `data/verhaaltjes.js` by `tools/verhaaltjesoverzicht.py`; do not edit by hand.",
        "The foutje is in **bold**, with the right word after it in brackets.",
    ]
    for level in lees()["levels"]:
        regels += ["", f"## Level {level['level']}: {level['beschrijving']}", ""]
        regels += [f"{i}. {toon(v)}" for i, v in enumerate(level["verhaaltjes"], 1)]
    return "\n".join(regels) + "\n"


if __name__ == "__main__":
    OVERZICHT.write_text(tekst(), encoding="utf-8", newline="\n")
    print(f"geschreven: {OVERZICHT.relative_to(ROOT)}")

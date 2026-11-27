"""Checks on the woordenlijst data, so broken entries are caught before a speler sees them.

Run from the project folder:  python -m pytest test
"""

import json
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
WOORDENLIJST = ROOT / "data" / "woordenlijst.js"
PLAATJES = ROOT / "img" / "woorden"
WOORDEN_PER_RONDE = 8  # same as WOORDEN_PER_RONDE in js/spel.js

# Klinker-klanken as taught in Veilig Leren Lezen.
KORTE_KLINKERS = {"a", "e", "i", "o", "u"}
LANGE_KLINKERS = {"aa", "ee", "oo", "uu"}
TWEETEKEN_KLINKERS = {"oe", "ie", "ui", "eu", "ij", "ei"}
ALLE_KLINKERS = KORTE_KLINKERS | LANGE_KLINKERS | TWEETEKEN_KLINKERS | {"ou", "au"}
MEERLETTER_MEDEKLINKERS = {"ch", "sch", "ng", "nk"}
ENKELE_MEDEKLINKERS = set("bcdfghjklmnpqrstvwxyz")
BEKENDE_KLANKEN = ALLE_KLINKERS | MEERLETTER_MEDEKLINKERS | ENKELE_MEDEKLINKERS

# Levels 1-3: one klinker from the level's group, no consonant clusters, no multi-letter medeklinkers.
# They allow 2 or 3 klanken: the spec's own level-3 example "ijs" has 2.
KLINKERS_PER_LEVEL = {1: KORTE_KLINKERS, 2: LANGE_KLINKERS, 3: TWEETEKEN_KLINKERS}


def lees_data(pad, open_teken, sluit_teken):
    """Data files are JSON wrapped in `var NAAM = ...;` so the game can load them from file:// (ADR 0001)."""
    tekst = pad.read_text(encoding="utf-8")
    return json.loads(tekst[tekst.index(open_teken) : tekst.rindex(sluit_teken) + 1])


DATA = lees_data(WOORDENLIJST, "{", "}")
LEVELS = {level["level"]: level for level in DATA["levels"]}
# Every woord, tagged with the number of the level it belongs to.
ALLE_WOORDEN = [dict(woord, level=level["level"]) for level in DATA["levels"] for woord in level["woorden"]]
VROEGE_LEVELS = sorted(KLINKERS_PER_LEVEL)


def woord_id(woord):
    return f"{woord['level']}:{woord['woord']}"


def dubbele(waarden):
    return sorted({w for w in waarden if waarden.count(w) > 1})


@pytest.mark.parametrize("woord", ALLE_WOORDEN, ids=woord_id)
def test_every_woord_has_a_picture_file(woord):
    assert (PLAATJES / woord["plaatje"]).is_file(), f"missing picture {woord['plaatje']}"


@pytest.mark.parametrize("woord", ALLE_WOORDEN, ids=woord_id)
def test_klanken_joined_spell_the_woord(woord):
    assert "".join(woord["klanken"]) == woord["woord"]


@pytest.mark.parametrize("woord", ALLE_WOORDEN, ids=woord_id)
def test_woord_is_lowercase_and_uses_known_klanken(woord):
    assert woord["woord"] == woord["woord"].lower()
    onbekend = [k for k in woord["klanken"] if k not in BEKENDE_KLANKEN]
    assert not onbekend, f"unknown klanken {onbekend}"


def test_no_duplicate_woorden():
    dubbel = dubbele([woord["woord"] for woord in ALLE_WOORDEN])
    assert not dubbel, f"duplicates: {dubbel}"


def test_no_two_woorden_share_a_picture():
    dubbel = dubbele([woord["plaatje"] for woord in ALLE_WOORDEN])
    assert not dubbel, f"shared pictures: {dubbel}"


@pytest.mark.parametrize("nummer", sorted(set(LEVELS) | set(VROEGE_LEVELS)))
def test_level_has_enough_woorden_for_a_ronde(nummer):
    assert nummer in LEVELS, f"level {nummer} is missing"
    assert len(LEVELS[nummer]["woorden"]) >= WOORDEN_PER_RONDE


# Afleiders per level, from the level ladder in SPEC.md: none in levels 1-3, 1 from level 4,
# 2 from level 9 and 3 in level 12.
AFLEIDERS_PER_LEVEL = {1: 0, 2: 0, 3: 0, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 2, 10: 2, 11: 2, 12: 3}


@pytest.mark.parametrize("nummer", sorted(LEVELS))
def test_level_has_the_afleiders_of_the_ladder(nummer):
    assert LEVELS[nummer]["afleiders"] == AFLEIDERS_PER_LEVEL[nummer]


@pytest.mark.parametrize("nummer", sorted(n for n in LEVELS if AFLEIDERS_PER_LEVEL[n] > 0))
def test_level_has_enough_other_klanken_for_its_afleiders(nummer):
    level = LEVELS[nummer]
    klanken = {k for woord in level["woorden"] for k in woord["klanken"]}
    for woord in level["woorden"]:
        anders = klanken - set(woord["klanken"])
        assert len(anders) >= level["afleiders"], f"{woord['woord']}: too few other klanken in level {nummer}"


@pytest.mark.parametrize("woord", [w for w in ALLE_WOORDEN if w["level"] in KLINKERS_PER_LEVEL], ids=woord_id)
def test_early_levels_only_use_their_klank_pattern(woord):
    level = woord["level"]
    klanken = woord["klanken"]
    klinkers = [k for k in klanken if k in ALLE_KLINKERS]

    assert 2 <= len(klanken) <= 3, "levels 1-3 have short woorden (at most 3 klanken)"
    assert len(klinkers) == 1, "exactly one klinker"
    assert klinkers[0] in KLINKERS_PER_LEVEL[level], f"klinker {klinkers[0]} doesn't belong in level {level}"
    for links, rechts in zip(klanken, klanken[1:]):
        assert links in ALLE_KLINKERS or rechts in ALLE_KLINKERS, "no consonant clusters"
    assert not set(klanken) & MEERLETTER_MEDEKLINKERS, "ch/sch/ng/nk come later"


def test_every_sticker_has_a_picture_and_appears_once():
    stickers = lees_data(ROOT / "data" / "stickers.js", "[", "]")
    assert stickers, "no stickers"
    assert not dubbele(stickers), f"duplicate stickers: {dubbele(stickers)}"
    ontbreekt = [s for s in stickers if not (ROOT / "img" / "stickers" / f"{s}.png").is_file()]
    assert not ontbreekt, f"missing sticker pictures: {ontbreekt}"

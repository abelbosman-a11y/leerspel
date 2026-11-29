"""Checks on the verhaaltjes of the leesspel: every foutje is a real word, one klank away from
the right word, so there is never a second right answer.

Run from the project folder:  python -m pytest test
"""

import sys

import pytest

from test_woordenlijst import ROOT, lees_data

sys.path.insert(0, str(ROOT / "tools"))
from verhaaltjesoverzicht import LEESTEKENS, OVERZICHT, tekst as overzicht_tekst  # noqa: E402

DATA = lees_data(ROOT / "data" / "verhaaltjes.js", "{", "}")
WOORDEN = set((ROOT / "test" / "opentaal" / "woorden.txt").read_text(encoding="utf-8").split())
VERHAALTJES_PER_RONDE = 5  # same as VERHAALTJES_PER_RONDE in js/leesspel.js
ZINNEN_PER_LEVEL = {1: 2, 2: 3, 3: 4, 4: 5, 5: 5, 6: 5}
LEVEL_ZONDER_FOUTJE = 6  # only the last level may have verhaaltjes without a foutje ("alles klopt")
KORTE_LEVELS = {1, 2}  # short sentences and short words
MAX_WOORDEN_PER_ZIN_KORT = 6
MAX_LETTERS_FOUTJE_KORT = 6
# Every klank a foutje may use: single letters, and the klanken written with more letters.
KLANKEN = set("abcdefghijklmnopqrstuvwxyz") | {
    "aa", "ee", "oo", "uu", "ie", "oe", "eu", "ui", "ei", "ij", "ou", "au", "ch", "ng", "auw", "ouw", "eeuw", "ieuw",
}
# Swaps that sound (almost) the same, so careful reading aloud wouldn't tell them apart.
KLINKT_HETZELFDE = [({"d", "t"}, "eind"), ({"s", "z"}, "begin"), ({"ei", "ij"}, "overal"), ({"au", "ou"}, "overal"), ({"g", "ch"}, "overal")]

ALLE = [(level["level"], v) for level in DATA["levels"] for v in level["verhaaltjes"]]
MET_FOUTJE = [(nummer, v) for nummer, v in ALLE if v["foutje"]]


def kaal(woord):
    return LEESTEKENS.sub("", woord)


def foutwoord(v):
    f = v["foutje"]
    return kaal(v["zinnen"][f["zin"]].split(" ")[f["woord"]])


def naam(item):
    nummer, v = item
    return f"L{nummer}: {' '.join(v['zinnen'])[:40]}"


def test_levels_are_numbered_in_order_with_enough_verhaaltjes():
    assert [l["level"] for l in DATA["levels"]] == list(range(1, len(DATA["levels"]) + 1))
    for level in DATA["levels"]:
        assert len(level["verhaaltjes"]) >= 2 * VERHAALTJES_PER_RONDE, f"level {level['level']}"


def test_no_verhaaltje_twice():
    teksten = [" ".join(v["zinnen"]) for _, v in ALLE]
    assert len(teksten) == len(set(teksten))


def test_every_verhaaltje_has_its_own_id():
    # The leesspel remembers by id which verhaaltjes she has read (new ones come first).
    ids = [v["id"] for _, v in ALLE]
    assert all(isinstance(i, str) and i for i in ids)
    assert len(ids) == len(set(ids))


@pytest.mark.parametrize("item", ALLE, ids=naam)
def test_the_sentences_fit_the_level(item):
    nummer, v = item
    assert len(v["zinnen"]) == ZINNEN_PER_LEVEL[nummer]
    for zin in v["zinnen"]:
        assert zin[0].isupper() and zin[-1] in ".!?", zin
        assert "  " not in zin
        if nummer in KORTE_LEVELS:
            assert len(zin.split(" ")) <= MAX_WOORDEN_PER_ZIN_KORT, zin


@pytest.mark.parametrize("item", ALLE, ids=naam)
def test_only_the_last_level_has_verhaaltjes_without_a_foutje(item):
    nummer, v = item
    assert v["foutje"] or nummer == LEVEL_ZONDER_FOUTJE


def test_about_one_in_five_of_the_last_level_has_no_foutje():
    # SPEC.md (Fourth version, Levels): in level 6 "about 1 in 5 verhaaltjes has no foutje".
    laatste = [v for nummer, v in ALLE if nummer == LEVEL_ZONDER_FOUTJE]
    zonder = [v for v in laatste if not v["foutje"]]
    assert 0.1 <= len(zonder) / len(laatste) <= 0.3


@pytest.mark.parametrize("item", MET_FOUTJE, ids=naam)
def test_the_foutje_is_short_in_the_first_levels(item):
    nummer, v = item
    if nummer in KORTE_LEVELS:
        assert len(v["foutje"]["goed"]) <= MAX_LETTERS_FOUTJE_KORT


@pytest.mark.parametrize("item", MET_FOUTJE, ids=naam)
def test_the_foutje_is_inside_a_sentence_never_its_first_word(item):
    _, v = item
    f = v["foutje"]
    woorden = v["zinnen"][f["zin"]].split(" ")
    assert 0 < f["woord"] < len(woorden)


@pytest.mark.parametrize("item", MET_FOUTJE, ids=naam)
def test_the_foutje_differs_from_the_right_word_in_exactly_one_klank(item):
    _, v = item
    f = v["foutje"]
    goed, fout = f["klanken"]["goed"], f["klanken"]["fout"]
    assert "".join(goed) == f["goed"]
    assert "".join(fout) == foutwoord(v)
    assert len(goed) == len(fout)
    assert set(goed) <= KLANKEN and set(fout) <= KLANKEN, "every part is a real klank"
    verschil = [i for i, (a, b) in enumerate(zip(goed, fout)) if a != b]
    assert len(verschil) == 1
    i = verschil[0]
    for paar, waar in KLINKT_HETZELFDE:
        plek_telt = waar == "overal" or (waar == "eind" and i == len(goed) - 1) or (waar == "begin" and i == 0)
        assert not ({goed[i], fout[i]} == paar and plek_telt), f"{f['goed']} and {foutwoord(v)} sound the same"


@pytest.mark.parametrize("item", MET_FOUTJE, ids=naam)
def test_both_words_are_real_dutch_words(item):
    _, v = item
    assert v["foutje"]["goed"] in WOORDEN
    assert foutwoord(v) in WOORDEN


def test_the_overview_for_the_parent_is_up_to_date():
    assert OVERZICHT.read_text(encoding="utf-8") == overzicht_tekst(), "run: python tools/verhaaltjesoverzicht.py"

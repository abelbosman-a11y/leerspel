"""Checks on the sporen data of the rekenspel.

Run from the project folder:  python -m pytest test
"""

import pytest

from test_woordenlijst import ROOT, lees_data

DATA = lees_data(ROOT / "data" / "sporen.js", "{", "}")
LEVELS_PER_SPOOR = 4  # same as LEVELS_PER_SPOOR in js/rekenspel.js
SOORTEN = {"plus", "min", "binnen-tiental", "over-tiental", "keer", "gat", "drie", "tientallen", "delen"}  # what js/rekenspel.js can make (SOMMEN_MAKERS)


def check_tijden(tijden):
    assert len(tijden) == LEVELS_PER_SPOOR
    for t in tijden:
        assert 0 < t["drieSterren"] < t["tweeSterren"], "3 sterren needs a faster answer than 2"
    for lager, hoger in zip(tijden, tijden[1:]):
        assert hoger["drieSterren"] < lager["drieSterren"], "each level asks for faster answers"
        assert hoger["tweeSterren"] < lager["tweeSterren"], "each level asks for faster answers"


def test_default_time_limits_get_stricter_per_level():
    check_tijden(DATA["tijden"])


def test_sporen_are_numbered_in_order():
    assert [s["spoor"] for s in DATA["sporen"]] == list(range(1, len(DATA["sporen"]) + 1))


@pytest.mark.parametrize("spoor", DATA["sporen"], ids=lambda s: f"spoor{s['spoor']}")
def test_spoor_is_well_formed(spoor):
    assert spoor["soort"] in SOORTEN
    assert spoor["beschrijving"] and spoor["voorbeeld"]
    if spoor["soort"] in ("plus", "min", "gat", "drie"):
        assert spoor["tot"] >= 5, "enough different sommen for a ronde"
    if spoor["soort"] in ("keer", "delen"):
        assert spoor["tafels"] and all(1 <= t <= 10 for t in spoor["tafels"])
    if "tijden" in spoor:
        check_tijden(spoor["tijden"])


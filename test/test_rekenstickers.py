"""Checks on the rekenspel's own sticker set.

Run from the project folder:  python -m pytest test
"""

import hashlib

from test_woordenlijst import ROOT, lees_data

STICKERS = lees_data(ROOT / "data" / "rekenstickers.js", "[", "]")
MAP = ROOT / "img" / "rekenstickers"


def inhoud(pad):
    return hashlib.sha256(pad.read_bytes()).hexdigest()


def test_about_36_rekenstickers_each_once_with_a_picture():
    assert 34 <= len(STICKERS) <= 40
    assert len(set(STICKERS)) == len(STICKERS), "a sticker twice"
    ontbreekt = [s for s in STICKERS if not (MAP / f"{s}.png").is_file()]
    assert not ontbreekt, f"missing pictures: {ontbreekt}"


def test_no_rekensticker_reuses_a_picture_from_elsewhere_in_the_game():
    elders = {inhoud(p) for p in (ROOT / "img").rglob("*.png") if p.parent != MAP}
    dubbel = [s for s in STICKERS if inhoud(MAP / f"{s}.png") in elders]
    assert not dubbel, f"same picture as elsewhere: {dubbel}"

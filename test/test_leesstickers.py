"""Checks on the leesspel's own sticker set (zee en strand: the sea, under water and on the beach).

Run from the project folder:  python -m pytest test
"""

from test_woordenlijst import ROOT, lees_data
from test_rekenstickers import inhoud

STICKERS = lees_data(ROOT / "data" / "leesstickers.js", "[", "]")
MAP = ROOT / "img" / "leesstickers"


def test_about_27_leesstickers_each_once_with_a_picture():
    assert 25 <= len(STICKERS) <= 32
    assert len(set(STICKERS)) == len(STICKERS), "a sticker twice"
    ontbreekt = [s for s in STICKERS if not (MAP / f"{s}.png").is_file()]
    assert not ontbreekt, f"missing pictures: {ontbreekt}"


def test_no_leessticker_reuses_a_picture_from_elsewhere_in_the_game():
    elders = {inhoud(p) for p in (ROOT / "img").rglob("*.png") if p.parent != MAP}
    dubbel = [s for s in STICKERS if inhoud(MAP / f"{s}.png") in elders]
    assert not dubbel, f"same picture as elsewhere: {dubbel}"

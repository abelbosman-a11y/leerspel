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


def de_enige_klinker(woord):
    """Checks the woord has one syllable (exactly one klinker) and returns that klinker."""
    klinkers = [k for k in woord["klanken"] if k in ALLE_KLINKERS]
    assert len(klinkers) == 1, "one syllable: exactly one klinker"
    return klinkers[0]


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


# Mixed levels play woorden from earlier levels again; every other woord is in one level only.
# Level 4: "levels 1 to 3 mixed"; level 9: the 4-6 klank woorden of levels 5-8; level 12: "mixed hard words".
GEMENGDE_LEVELS = {4: (1, 2, 3), 9: (5, 6, 7, 8), 12: (10, 11)}
EIGEN_WOORDEN = [w for w in ALLE_WOORDEN if w["level"] not in GEMENGDE_LEVELS]


@pytest.mark.parametrize("nummer", sorted(LEVELS))
def test_no_woord_twice_in_a_level(nummer):
    dubbel = dubbele([w["woord"] for w in LEVELS[nummer]["woorden"]])
    assert not dubbel, f"duplicates in level {nummer}: {dubbel}"


def test_no_woord_in_two_levels_except_the_mixed_level():
    dubbel = dubbele([woord["woord"] for woord in EIGEN_WOORDEN])
    assert not dubbel, f"duplicates: {dubbel}"


def test_no_two_woorden_share_a_picture():
    dubbel = dubbele([woord["plaatje"] for woord in EIGEN_WOORDEN])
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
    klinker = de_enige_klinker(woord)

    assert 2 <= len(klanken) <= 3, "levels 1-3 have short woorden (at most 3 klanken)"
    assert klinker in KLINKERS_PER_LEVEL[level], f"klinker {klinker} doesn't belong in level {level}"
    for links, rechts in zip(klanken, klanken[1:]):
        assert links in ALLE_KLINKERS or rechts in ALLE_KLINKERS, "no consonant clusters"
    assert not set(klanken) & MEERLETTER_MEDEKLINKERS, "ch/sch/ng/nk come later"


def test_every_sticker_has_a_picture_and_appears_once():
    stickers = lees_data(ROOT / "data" / "stickers.js", "[", "]")
    assert stickers, "no stickers"
    assert not dubbele(stickers), f"duplicate stickers: {dubbele(stickers)}"
    ontbreekt = [s for s in stickers if not (ROOT / "img" / "stickers" / f"{s}.png").is_file()]
    assert not ontbreekt, f"missing sticker pictures: {ontbreekt}"


# --- levels 4-8: the klank patterns of the level ladder ------------------------

def delen(klanken):
    """Split a one-klinker woord into (medeklinkers before, klinker, medeklinkers after)."""
    i = next(i for i, k in enumerate(klanken) if k in ALLE_KLINKERS)
    return klanken[:i], klanken[i], klanken[i + 1:]


def woorden_van(nummer):
    return [w for w in ALLE_WOORDEN if w["level"] == nummer]


GEMENGDE_WOORDEN = [w for w in ALLE_WOORDEN if w["level"] in GEMENGDE_LEVELS]


@pytest.mark.parametrize("woord", GEMENGDE_WOORDEN, ids=woord_id)
def test_mixed_levels_reuse_woorden_from_their_source_levels(woord):
    bronnen = GEMENGDE_LEVELS[woord["level"]]
    eerder = [w for w in ALLE_WOORDEN if w["level"] in bronnen and w["woord"] == woord["woord"]]
    assert eerder, f"{woord['woord']} is not in levels {bronnen}"
    assert (eerder[0]["klanken"], eerder[0]["plaatje"]) == (woord["klanken"], woord["plaatje"])


@pytest.mark.parametrize("nummer", sorted(GEMENGDE_LEVELS))
def test_mixed_level_has_woorden_from_each_source_level(nummer):
    eigen = {x["woord"] for x in woorden_van(nummer)}
    herkomst = {w["level"] for w in ALLE_WOORDEN if w["level"] in GEMENGDE_LEVELS[nummer] and w["woord"] in eigen}
    assert herkomst == set(GEMENGDE_LEVELS[nummer])


def check_zonder_meerletter_medeklinkers(woord):
    de_enige_klinker(woord)
    assert not set(woord["klanken"]) & MEERLETTER_MEDEKLINKERS, "ch/sch/ng/nk come in level 8"


@pytest.mark.parametrize("woord", woorden_van(5), ids=woord_id)
def test_level_5_has_a_cluster_at_the_end(woord):
    check_zonder_meerletter_medeklinkers(woord)
    voor, _, na = delen(woord["klanken"])
    assert len(voor) <= 1 and len(na) >= 2


@pytest.mark.parametrize("woord", woorden_van(6), ids=woord_id)
def test_level_6_has_a_cluster_at_the_start(woord):
    check_zonder_meerletter_medeklinkers(woord)
    voor, _, na = delen(woord["klanken"])
    assert len(voor) >= 2 and len(na) <= 1


@pytest.mark.parametrize("woord", woorden_van(7), ids=woord_id)
def test_level_7_has_clusters_and_at_most_5_klanken(woord):
    check_zonder_meerletter_medeklinkers(woord)
    voor, _, na = delen(woord["klanken"])
    assert len(woord["klanken"]) <= 5
    assert len(voor) >= 2 or len(na) >= 2


@pytest.mark.parametrize("woord", woorden_van(8), ids=woord_id)
def test_level_8_has_sch_ng_nk_or_ch(woord):
    de_enige_klinker(woord)
    assert set(woord["klanken"]) & MEERLETTER_MEDEKLINKERS


# --- levels 9-12 -----------------------------------------------------------------

def aantal_klinkers(woord):
    return len([k for k in woord["klanken"] if k in ALLE_KLINKERS])


@pytest.mark.parametrize("woord", woorden_van(9), ids=woord_id)
def test_level_9_has_4_to_6_klanken(woord):
    assert 4 <= len(woord["klanken"]) <= 6


@pytest.mark.parametrize("woord", woorden_van(10), ids=woord_id)
def test_level_10_has_two_syllables(woord):
    assert aantal_klinkers(woord) == 2


@pytest.mark.parametrize("woord", woorden_van(11), ids=woord_id)
def test_level_11_has_long_woorden(woord):
    # "Longer words (olifant, banaan, paraplu)": banaan has two syllables but 5 klanken.
    assert 5 <= len(woord["klanken"]) <= 10, "long, but still fits on one row of vakjes (css .vakjes.lang)"


@pytest.mark.parametrize("woord", woorden_van(12), ids=woord_id)
def test_level_12_has_hard_woorden(woord):
    assert len(woord["klanken"]) >= 6


# --- uitdagingen: bonus levels with confusable klanken as afleiders -----------------

UITDAGINGEN = DATA.get("uitdagingen", [])
UITDAGING_WOORDEN = [dict(woord, uitdaging=u) for u in UITDAGINGEN for woord in u["woorden"]]


def uitdaging_woord_id(woord):
    return f"u{woord['uitdaging']['uitdaging']}:{woord['woord']}"


def test_uitdagingen_are_numbered_and_follow_a_level():
    assert [u["uitdaging"] for u in UITDAGINGEN] == list(range(1, len(UITDAGINGEN) + 1))
    for u in UITDAGINGEN:
        assert u["naLevel"] in LEVELS


@pytest.mark.parametrize("uitdaging", UITDAGINGEN, ids=lambda u: f"u{u['uitdaging']}")
def test_uitdaging_has_enough_woorden_afleiders_and_its_own_gouden_sticker(uitdaging):
    assert len(uitdaging["woorden"]) >= WOORDEN_PER_RONDE
    assert not dubbele([w["woord"] for w in uitdaging["woorden"]])
    assert uitdaging["afleiders"] >= 1
    assert all(len(paar) >= 2 for paar in uitdaging["paren"])
    gewone = lees_data(ROOT / "data" / "stickers.js", "[", "]")
    assert uitdaging["sticker"] not in gewone, "a gouden sticker is not one of the normal stickers"
    assert (ROOT / "img" / "stickers" / f"{uitdaging['sticker']}.png").is_file()


def test_every_uitdaging_has_a_different_gouden_sticker():
    assert not dubbele([u["sticker"] for u in UITDAGINGEN])


@pytest.mark.parametrize("woord", UITDAGING_WOORDEN, ids=uitdaging_woord_id)
def test_uitdaging_woord_is_well_formed(woord):
    assert (PLAATJES / woord["plaatje"]).is_file(), f"missing picture {woord['plaatje']}"
    assert "".join(woord["klanken"]) == woord["woord"]
    paar_klanken = {k for paar in woord["uitdaging"]["paren"] for k in paar}
    assert set(woord["klanken"]) & paar_klanken, "every woord has a klank from the uitdaging's pairs"


@pytest.mark.parametrize("woord", UITDAGING_WOORDEN, ids=uitdaging_woord_id)
def test_uitdaging_woord_only_uses_klanken_learned_by_then(woord):
    na_level = woord["uitdaging"]["naLevel"]
    geleerd = {k for w in ALLE_WOORDEN if w["level"] <= na_level for k in w["klanken"]}
    assert set(woord["klanken"]) <= geleerd, f"klanken not in levels 1-{na_level}: {set(woord['klanken']) - geleerd}"


@pytest.mark.parametrize("woord", UITDAGING_WOORDEN, ids=uitdaging_woord_id)
def test_uitdaging_woord_matches_the_same_woord_in_a_level(woord):
    eerder = [w for w in ALLE_WOORDEN if w["woord"] == woord["woord"]]
    for w in eerder:
        assert (w["klanken"], w["plaatje"]) == (woord["klanken"], woord["plaatje"])


def test_there_is_an_uitdaging_after_levels_3_6_9_and_12():
    assert [u["naLevel"] for u in UITDAGINGEN] == [3, 6, 9, 12]


@pytest.mark.parametrize("uitdaging", UITDAGINGEN, ids=lambda u: f"u{u['uitdaging']}")
def test_uitdaging_has_woorden_for_both_sides_of_its_pairs(uitdaging):
    """Every pair klank gets a woord, unless no woord learned by then has it (no woord has `ou`)."""
    geleerd = {k for w in ALLE_WOORDEN if w["level"] <= uitdaging["naLevel"] for k in w["klanken"]}
    in_uitdaging = {k for w in uitdaging["woorden"] for k in w["klanken"]}
    paar_klanken = {k for paar in uitdaging["paren"] for k in paar}
    ontbreekt = sorted((paar_klanken & geleerd) - in_uitdaging)
    assert not ontbreekt, f"no woord with {ontbreekt}"

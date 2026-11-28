"""Checks the list of files the service worker keeps for playing offline.

Run from the project folder:  python -m pytest test
"""

import re
import sys

from test_woordenlijst import ROOT

sys.path.insert(0, str(ROOT / "tools"))
from bestandenlijst import LIJST, tekst  # noqa: E402


def test_the_offline_list_names_exactly_the_files_of_the_game():
    assert LIJST.read_text(encoding="utf-8") == tekst(), "run: python tools/bestandenlijst.py"


def test_the_offline_list_has_the_page_and_every_script_it_loads():
    lijst = LIJST.read_text(encoding="utf-8")
    pagina = (ROOT / "index.html").read_text(encoding="utf-8")
    assert '"index.html"' in lijst
    geladen = re.findall(r'(?:src|href)="([^"#:]+)"', pagina)
    assert geladen, "the page loads scripts and a stylesheet"
    for bestand in geladen:
        assert f'"{bestand}"' in lijst, bestand

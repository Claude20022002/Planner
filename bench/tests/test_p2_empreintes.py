"""Tests de l'outil d'empreintes de P2 : stratégies, jeu de cas et compilation à une révision."""

import re

from bench.kernel import SOURCES
from bench.kernel.mesure_calendrier import DATES
from bench.runner import e6, p2_empreintes as p2


def test_les_strategies_sont_celles_du_noyau():
    texte = (SOURCES / "Strategie.java").read_text(encoding="utf-8")
    noms = re.search(r"enum Strategie \{\s*([A-Z_, ]+);", texte).group(1)
    assert p2.STRATEGIES == tuple(n.strip().lower() for n in noms.split(","))


def test_le_jeu_reste_dans_e6_et_hors_des_graines_scellees():
    assert p2.GRAINE_E6 in e6.GRAINES
    assert p2.GRAINE_E6 not in (*e6.GRAINES_SCELLEES, *e6.GRAINES_VERDICT)
    for scenario, variante in p2.E6:
        assert scenario in (*e6.SCENARIOS, "S1-easy") and variante in e6.VARIANTES
    assert len(p2.E6) + len(p2.PRIVES) * (1 + len(DATES) + 1) == 21


def test_compile_le_noyau_a_une_revision(tmp_path):
    classes = p2.classes_a("HEAD", tmp_path)
    assert (classes / "ma/hestim/solver/noyau/NoyauBanc.class").is_file()
    assert (classes / "ma/hestim/solver/noyau/Voisinages.class").is_file()
    assert sorted(p.name for p in (tmp_path / "sources").iterdir()) == sorted(p.name for p in SOURCES.glob("*.java"))

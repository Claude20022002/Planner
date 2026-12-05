"""Validateurs officiels : lecture du verdict d'Udine et confrontation à itc_cost (plan MOT-16, § 8).

La sortie ci-dessous est écrite ici, au format du validateur ; un faux validateur en Python remplace le programme compilé.
"""

import sys

import pytest

from bench.public.validateurs import confronter_udine, lire_udine, valider_udine

SORTIE = """[S(1)] Course c1 uses 2 different rooms

Violations of Lectures (hard) : 0
Violations of Conflicts (hard) : 0
Violations of Availability (hard) : 0
Violations of RoomOccupation (hard) : 0
Cost of RoomCapacity (soft) : 3
Cost of MinWorkingDays (soft) : 5
Cost of IsolatedLectures (soft) : 4
Cost of RoomStability (soft) : 1

Summary: Total Cost = 13
"""
COUT = {"capacity": 3, "min_days": 5, "isolated": 4, "stability": 1, "total": 13}


def test_lecture_du_verdict():
    verdict = lire_udine(SORTIE)
    assert verdict["faisable"] and verdict["total"] == 13 and verdict["avertissements"] == 0
    assert verdict["couts"] == {"capacity": 3, "min_days": 5, "isolated": 4, "stability": 1}


def test_violation_dure_et_avertissements():
    verdict = lire_udine(SORTIE.replace("Conflicts (hard) : 0", "Conflicts (hard) : 2") + "There are 3 warnings!\n")
    assert not verdict["faisable"] and verdict["dures"]["Conflicts"] == 2 and verdict["avertissements"] == 3
    assert confronter_udine(verdict, COUT) == ["Conflicts : 2 violation(s) dure(s)"]


def test_sortie_sans_total_refusee():
    with pytest.raises(ValueError):
        lire_udine("Output file does not exist!")


def test_accord_et_ecart_par_composante():
    assert confronter_udine(lire_udine(SORTIE), COUT) == []
    ecarts = confronter_udine(lire_udine(SORTIE), dict(COUT, isolated=6, total=15))
    assert ecarts == ["isolated : validateur 4, itc_cost 6", "total : validateur 13, itc_cost 15"]


def test_appel_du_programme(tmp_path):
    faux = tmp_path / "faux_validateur.py"
    faux.write_text(
        "import sys, pathlib\n"
        "formulation, instance, solution = sys.argv[1:4]\n"
        "assert formulation == 'UD2' and instance == 'essai.ectt'\n"
        "assert pathlib.Path(solution).read_text() == 'c1 A 0 0\\n'\n"
        f"print({SORTIE!r})\n", encoding="utf-8")
    assert valider_udine([sys.executable, str(faux)], "essai.ectt", "c1 A 0 0\n")["total"] == 13


def test_programme_en_echec(tmp_path):
    faux = tmp_path / "faux_validateur.py"
    faux.write_text("import sys\nsys.exit(1)\n", encoding="utf-8")
    with pytest.raises(RuntimeError):
        valider_udine([sys.executable, str(faux)], "essai.ectt", "")

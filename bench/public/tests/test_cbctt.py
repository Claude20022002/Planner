"""ITC 2007 (CB-CTT) : lecture du .ectt, poids alignés sur UD2, solution au format officiel (plan MOT-16, § 4.2.1 et § 8).

Instance fictive écrite ici : aucune instance publique dans le dépôt.
"""

import pytest

from bench.public.cbctt import POIDS_UD2, convert, ecrire_solution, itc_cost, lire_solution
from bench.verifier.inputs import WEIGHTS

CTT = """Name: Essai
Courses: 2
Rooms: 2
Days: 2
Periods_per_day: 2
Curricula: 1
Constraints: 1

COURSES:
c1 t1 2 2 30
c2 t2 1 1 50

ROOMS:
A\t40
B\t20

CURRICULA:
q1 2 c1 c2

UNAVAILABILITY_CONSTRAINTS:
c2 0 0

END.
"""

# Même instance au format étendu d'OptHub : un champ de plus par cours et par salle, salles préfixées, ROOM_CONSTRAINTS
ECTT = """Name: Essai
Courses: 2
Rooms: 2
Days: 2
Periods_per_day: 2
Curricula: 1
Min_Max_Daily_Lectures: 0 2
UnavailabilityConstraints: 1
RoomConstraints: 1

COURSES:
c1 t1 2 2 30 0
c2 t2 1 1 50 1

ROOMS:
rA 40 0
rB 20 1

CURRICULA:
q1 2 c1 c2

UNAVAILABILITY_CONSTRAINTS:
c2 0 0

ROOM_CONSTRAINTS:
c1 rB

END.
"""

# c1 lundi périodes 0 et 1 (salles A puis B), c2 mardi période 0 en A
SOLUTION = {"assignments": [{"lesson_id": "c1-1", "slot_id": 1, "room_id": 1}, {"lesson_id": "c1-2", "slot_id": 2, "room_id": 2},
                            {"lesson_id": "c2-1", "slot_id": 3, "room_id": 1}]}


@pytest.fixture
def fichiers(tmp_path):
    (tmp_path / "essai.ctt").write_text(CTT, encoding="latin-1")
    (tmp_path / "essai.ectt").write_text(ECTT, encoding="latin-1")
    return tmp_path / "essai.ctt", tmp_path / "essai.ectt"


def test_par_defaut_l_instance_de_mot14_ne_change_pas(fichiers):
    instance = convert(fichiers[0])
    assert instance["problem"]["poidsDesRegles"] == {}
    assert instance["instance_id"] == "cbctt-essai" and "poids" not in instance["meta"]["spec"]
    assert instance == convert(fichiers[0], poids_ud2=False)


def test_poids_ud2(fichiers):
    instance = convert(fichiers[0], poids_ud2=True)
    poids = instance["problem"]["poidsDesRegles"]
    assert poids == POIDS_UD2 and len(poids) == len(WEIGHTS)
    assert poids[WEIGHTS["s02_distinct_days"][0]] == 5 and poids[WEIGHTS["s04_gaps"][0]] == 2
    assert sum(poids.values()) == 7
    assert instance["instance_id"] == "cbctt-essai-ud2" and instance["meta"]["spec"]["poids"] == "UD2"
    assert instance["instance_hash"] != convert(fichiers[0])["instance_hash"]


def test_ectt_et_ctt_donnent_le_meme_probleme(fichiers):
    assert convert(fichiers[1])["instance_hash"] == convert(fichiers[0])["instance_hash"]


def test_cout_ud2_calcule_a_la_main(fichiers):
    # capacité : c1 en B (30 - 20) + c2 en A (50 - 40) = 20 ; jours minimaux : c1 sur un jour au lieu de 2, × 5 ;
    # stabilité : c1 dans deux salles ; isolé : c2 seul le mardi, × 2
    attendu = {"capacity": 20, "min_days": 5, "isolated": 2, "stability": 1, "total": 28}
    for chemin in fichiers:
        assert itc_cost(chemin, SOLUTION) == attendu


def test_solution_officielle_et_aller_retour(fichiers):
    ctt, ectt = fichiers
    assert ecrire_solution(ctt, SOLUTION) == "c1 A 0 0\nc1 B 0 1\nc2 A 1 0\n"
    texte = ecrire_solution(ectt, SOLUTION)
    assert texte == "c1 rA 0 0\nc1 rB 0 1\nc2 rA 1 0\n"
    relue = lire_solution(ectt, texte)
    assert relue == {**SOLUTION, "ignorees": []}
    assert ecrire_solution(ectt, relue) == texte and itc_cost(ectt, relue)["total"] == 28


def test_lignes_hors_format_ecartees_comme_le_validateur(fichiers):
    texte = "c1 rA 0 0\nc1 rB 0 1\nc2 rA 1 0\nCost: 28\nTime: 1.5\nc9 rA 0 0\n"
    relue = lire_solution(fichiers[1], texte)
    assert relue["assignments"] == SOLUTION["assignments"]
    assert relue["ignorees"] == ["Cost: 28", "Time: 1.5", "c9 rA 0 0"]


def test_lecon_non_placee_sans_ligne(fichiers):
    partielle = {"assignments": SOLUTION["assignments"][:2] + [{"lesson_id": "c2-1", "slot_id": None, "room_id": None}]}
    assert ecrire_solution(fichiers[0], partielle) == "c1 A 0 0\nc1 B 0 1\n"

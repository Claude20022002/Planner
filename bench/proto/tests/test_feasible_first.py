"""Départ valide : trajet entre campus, salle épinglée, accord avec le vérificateur indépendant."""
import pytest

from bench.adapters.milp_model import profile_instance
from bench.generator import generate
from bench.generator.specs import normalize
from bench.proto.feasible_first import start
from bench.verifier import verify


def slot(key: int, begin: int) -> dict:
    return {"id": key, "jour": 1, "debut": begin, "fin": begin + 90, "rang": key, "regime": "initiale", "suivantId": None, "finAvecSuivant": None}


def lesson(key: str, kind: str) -> dict:
    return {"id": key, "enseignementId": 1, "coursId": 1, "type": "TD", "regime": "initiale", "longueur": 1, "enseignants": [1], "groupes": [1],
            "groupesDirects": [1], "feuilles": [1], "effectif": 5, "typeSalleRequis": kind, "equipementsRequis": [], "distanciel": False, "epinglee": False}


def micro(travel: int, gap: int = 0) -> dict:
    """Un groupe, un enseignant, deux créneaux, deux cours dont les salles sont sur deux campus."""
    rooms = [{"id": i, "nom": str(i), "capacite": 9, "type": kind, "equipements": [], "campusId": i} for i, kind in ((1, "labo"), (2, "salle"))]
    return {"schema_version": "instance.v1", "instance_id": "micro", "instance_hash": "0" * 64, "meta": {}, "planted": None, "expected_feasibility": "unknown",
            "problem": {"creneaux": [slot(1, 480), slot(2, 570 + gap)], "salles": rooms, "voeux": [], "ressources": [{"nature": "GROUPE", "id": 1}],
                        "lecons": [lesson("a", "labo"), lesson("b", "salle")], "poidsDesRegles": {},
                        "parametres": {"maxMinutesJourGroupe": 480, "maxMinutesJourEnseignant": 480, "trajetDefautMinutes": travel, "trajets": {}}}}


@pytest.mark.parametrize("travel, gap, feasible", [(0, 0, True), (30, 0, False), (30, 29, False), (30, 30, True)])
def test_travel_between_campuses(travel, gap, feasible):
    solution, info = start(micro(travel, gap), 10, 1, 1)
    assert (solution is not None) == feasible
    assert ("proof" in info) == (not feasible)


def test_declared_travel_wins_over_default():
    instance = micro(30)
    instance["problem"]["parametres"]["trajets"] = {"1-2": 0}
    assert start(instance, 10, 1, 1)[0] is not None


def test_pinned_room_is_kept():
    instance = micro(0)
    instance["problem"]["salles"].append({"id": 3, "nom": "3", "capacite": 9, "type": "labo", "equipements": [], "campusId": 1})
    instance["problem"]["lecons"][0].update(epinglee=True, creneau={"id": 2}, salle={"id": 3})
    solution, _ = start(instance, 10, 1, 1)
    assert {"lesson_id": "a", "slot_id": 2, "room_id": 3} in solution["assignments"]


@pytest.mark.parametrize("campuses", [1, 2])
@pytest.mark.parametrize("spec", ["S1-easy", "S1-tight", "S2-tight"])
def test_generated_instances(spec, campuses):
    instance = generate({**normalize(spec), "n_campus": campuses}, seed=201)
    solution, info = start(instance, 60, 2, 1)
    assert solution is not None, info
    assert verify(profile_instance(instance, "core"), solution)["feasible"]

"""Petits emplois du temps écrits à la main pour le vérificateur."""

from hashlib import sha256
import json


def slot(key, day, rank, start, next_id=None):
    return dict(id=key, jour=day, rang=rank, debut=start, fin=start + 60, regime="initiale",
                suivantId=next_id, finAvecSuivant=start + 120 if next_id is not None else None)


def room(key, campus=1, capacity=25):
    return dict(id=key, nom=f"Salle {key}", capacite=capacity, type="salle",
                equipements=["tableau"], campusId=campus)


def lesson(key):
    return dict(id=key, enseignementId="e1", coursId=1, type="TD", regime="initiale", longueur=1,
                enseignants=[1], groupes=[1], groupesDirects=[1], feuilles=[1], effectif=25,
                typeSalleRequis=None, equipementsRequis=[], distanciel=False, epinglee=False)


def assignment(key, when, where=1):
    return dict(lesson_id=key, slot_id=when, room_id=where)


def documents(problem, assignments):
    digest = sha256(json.dumps(problem, ensure_ascii=False, separators=(",", ":"),
                                sort_keys=True).encode("utf-8")).hexdigest()
    return (
        dict(schema_version="instance.v1", instance_id="test", instance_hash=digest,
             meta={}, planted=None, expected_feasibility="unknown", problem=problem),
        dict(schema_version="solution.v1", instance_hash=digest, solver="test", assignments=assignments),
    )


def example():
    problem = dict(
        creneaux=[slot(1, 1, 1, 480, 2), slot(2, 1, 2, 540), slot(3, 1, 3, 570),
                  slot(4, 2, 1, 480, 5), slot(5, 2, 2, 540)],
        salles=[room(1), room(2)],
        lecons=[lesson("a"), lesson("b")], voeux=[],
        ressources=[dict(nature="ENSEIGNANT", id=1), dict(nature="GROUPE", id=1)],
        parametres=dict(maxMinutesJourGroupe=480, maxMinutesJourEnseignant=480,
                        trajetDefautMinutes=30, trajets={}),
    )
    return problem, [assignment("a", 1), assignment("b", 4)]

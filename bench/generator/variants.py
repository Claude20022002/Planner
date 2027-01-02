"""Dérive des instances dont l'infaisabilité est démontrée par construction."""

from copy import deepcopy

from .margins import room_limit
from .specs import HARD_VARIANTS, GenerationError
from .variants_hard import greffer


def make_infeasible(problem, variant):
    """Modifie le problème et donne une preuve indépendante du solveur."""
    if variant in HARD_VARIANTS:
        return greffer(problem, variant)
    lessons = problem["lecons"]
    if not lessons:
        raise GenerationError("La variante requiert un témoin contenant des leçons.")
    base = lessons[0]
    slots = problem["creneaux"]
    if variant == "pigeonhole":
        clone_lessons(lessons, base, len(slots) // base["longueur"] + 1)
        return "Une même feuille doit suivre davantage de créneaux que la semaine n’en offre."
    if variant == "teacher_blocked":
        teacher = base["enseignants"][0]
        problem["voeux"] = [w for w in problem["voeux"] if w["enseignantId"] != teacher]
        problem["voeux"].extend(dict(enseignantId=teacher, creneauId=s["id"], type="INDISPONIBLE") for s in slots)
        return "Tous les créneaux sont indisponibles pour un enseignant dont une leçon est obligatoire."
    if variant == "room_capacity":
        room = next(r for r in problem["salles"] if r["type"] == base["typeSalleRequis"])
        room["equipements"].append("equipement-unique")
        base["equipementsRequis"].append("equipement-unique")
        clone_lessons(lessons, base, len(slots) // base["longueur"] + 1)
        return "Les leçons exigeant un équipement unique dépassent les créneaux de la seule salle équipée."
    base["effectif"] = 1 + max(map(room_limit, problem["salles"]))
    return "Une leçon exige une salle dont la capacité dépasse celle de toutes les salles de son type."


def clone_lessons(lessons, base, count):
    for i in range(count):
        lesson = deepcopy(base)
        lesson["id"] = f"preuve-{i + 1}"
        lessons.append(lesson)

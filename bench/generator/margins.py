"""Ajoute une marge expérimentale et construit un témoin qui en a besoin."""

from copy import deepcopy

from .specs import GenerationError


WITNESS_EQUIPMENT = "preuve-marge-capacite"
BLOCKER_EQUIPMENT = "preuve-marge-capacite-reservee"


def room_limit(room):
    nominal = room["capacite"]
    tolerance = room.get("tolerance", {})
    budgets = [tolerance["places"]] if "places" in tolerance else []
    if "relative_pct" in tolerance:
        budgets.append(nominal * tolerance["relative_pct"] // 100)
    limit = nominal + min(budgets, default=0)
    ceiling = room.get("hard_cap")
    return min(limit, ceiling) if ceiling is not None else limit


def apply_margin(problem, assignments, margin, variant):
    """Applique les paramètres hors laboratoires et contrôle le témoin."""
    if not margin and variant != "margin_only":
        return
    rooms = {room["id"]: room for room in problem["salles"]}
    for room in rooms.values():
        if room["type"] != "labo" and margin:
            room.update(deepcopy(margin))
    limits = {rid: room_limit(room) for rid, room in rooms.items()}
    lessons = {lesson["id"]: lesson for lesson in problem["lecons"]}
    for a in assignments:
        rid = a["room_id"]
        if rid is not None and lessons[a["lesson_id"]]["effectif"] > limits[rid]:
            raise GenerationError(f"La marge demandée invalide le témoin dans la salle {rid}.")
    if variant == "margin_only":
        require_margin(problem, assignments)


def require_margin(problem, assignments):
    """Ajoute deux leçons pour un même créneau. Sans marge, elles ont la même salle."""
    rooms = problem["salles"]
    source = next((r for r in rooms if r["type"] != "labo" and room_limit(r) > r["capacite"]), None)
    if source is None:
        raise GenerationError("margin_only exige une marge positive utilisable dans une salle hors laboratoire.")
    first_room = max(r["id"] for r in rooms) + 1
    headcount = source["capacite"] + 1
    rooms.extend([
        dict(deepcopy(source), id=first_room, nom=f"Salle {first_room}", equipements=[WITNESS_EQUIPMENT]),
        dict(deepcopy(source), id=first_room + 1, nom=f"Salle {first_room + 1}", capacite=headcount,
             equipements=[WITNESS_EQUIPMENT, BLOCKER_EQUIPMENT]),
    ])
    slots = problem["creneaux"]
    chosen = slots[0]
    resources = problem["ressources"]
    first_resource = max((r["id"] for r in resources), default=0) + 1
    lessons = problem["lecons"]
    first_teaching = max((l["enseignementId"] for l in lessons), default=0) + 1
    first_course = max((l["coursId"] for l in lessons), default=0) + 1
    for i, equipment in enumerate((WITNESS_EQUIPMENT, BLOCKER_EQUIPMENT)):
        resource = first_resource + i
        resources.extend([dict(nature="ENSEIGNANT", id=resource), dict(nature="GROUPE", id=resource)])
        lesson_id = f"preuve-marge-{i + 1}"
        lessons.append(dict(id=lesson_id, enseignementId=first_teaching + i, coursId=first_course + i,
                            type="TD", regime=chosen["regime"], longueur=1,
                            enseignants=[resource], groupes=[resource], groupesDirects=[resource],
                            feuilles=[resource], effectif=headcount, typeSalleRequis=source["type"],
                            equipementsRequis=[equipment], distanciel=False, epinglee=False))
        problem["voeux"].extend(dict(enseignantId=resource, creneauId=s["id"], type="INDISPONIBLE")
                                for s in slots if s["id"] != chosen["id"])
        assignments.append(dict(lesson_id=lesson_id, slot_id=chosen["id"], room_id=first_room + i))

"""Validation structurelle des objets échangés avec le vérificateur."""

import re


class InputError(ValueError):
    """Signale un document dont les faits ne peuvent pas être vérifiés."""


WEIGHTS = {
    "s01_one_campus": ("Un seul campus par jour pour un groupe", 10),
    "s02_distinct_days": ("Séances d'un enseignement sur des jours différents", 20),
    "s03_cm_first": ("CM avant TD et TP du même module", 5),
    "s04_gaps": ("Journées sans trous", 5),
    "s05_avoid": ("Vœu : créneau à éviter", 3),
    "s06_preferred": ("Vœu : créneau préféré", 1),
    "s07_remote_room": ("Pas de salle en distanciel", 5),
    "s08_room_size": ("Salle à la taille du groupe", 1),
    "s09_room_change": ("Même salle pour deux cours qui se suivent", 2),
}


def integer(value):
    return type(value) is int


def natural(value):
    return integer(value) and value >= 0


def identifier(value):
    return integer(value) or type(value) is str and bool(value)


def records(data, key):
    value = data[key]
    if not isinstance(value, list) or any(not isinstance(item, dict) for item in value):
        raise InputError(f"{key} doit être une liste d’objets.")
    return value


def list_of(data, key, predicate):
    if not isinstance(data[key], list) or not all(map(predicate, data[key])):
        raise InputError(f"Valeur invalide dans {key}.")
    return data[key]


def index(items, valid_id, name):
    result = {}
    for item in items:
        key = item["id"]
        if not valid_id(key) or key in result:
            raise InputError(f"Identifiant invalide ou dupliqué dans {name}.")
        result[key] = item
    return result


def validate_slot(slot, slots):
    if not integer(slot["jour"]) or not 1 <= slot["jour"] <= 6:
        raise InputError("Jour de créneau invalide.")
    if not all(natural(slot[k]) for k in ("debut", "fin", "rang")) or slot["fin"] <= slot["debut"]:
        raise InputError("Bornes de créneau invalides.")
    if slot["regime"] is not None and not identifier(slot["regime"]):
        raise InputError("Régime de créneau invalide.")
    following = slot["suivantId"]
    combined_end = slot["finAvecSuivant"]
    if following is None:
        if combined_end is not None:
            raise InputError("Fin double sans créneau suivant.")
        return
    if not integer(following) or following not in slots:
        raise InputError("Créneau suivant inconnu.")
    subsequent = slots[following]
    if (subsequent["jour"] != slot["jour"] or subsequent["debut"] < slot["fin"]
            or not integer(combined_end) or combined_end != subsequent["fin"]):
        raise InputError("Créneau suivant incohérent.")


def validate_room(room):
    if not natural(room["capacite"]) or not isinstance(room["nom"], str):
        raise InputError("Salle invalide.")
    for field in ("type", "campusId"):
        if room[field] is not None and not identifier(room[field]):
            raise InputError(f"Valeur de salle invalide dans {field}.")
    list_of(room, "equipements", identifier)
    tolerance = room.get("tolerance")
    if tolerance is not None and (
        not isinstance(tolerance, dict)
        or tolerance.keys() - {"relative_pct", "places"}
        or any(value is not None and not natural(value) for value in tolerance.values())
        or (tolerance.get("relative_pct") or 0) > 100
    ):
        raise InputError("Tolérance de salle invalide.")
    if room.get("hard_cap") is not None and not natural(room["hard_cap"]):
        raise InputError("Plafond de capacité invalide.")

    # Les calculs du banc lisent l'absence de borne. Garder la requête brute intacte.
    if "tolerance" not in room:
        return room
    return {**room, "tolerance": {key: value for key, value in (tolerance or {}).items() if value is not None}}


def validate_lesson(lesson):
    for field in ("enseignants", "groupes", "groupesDirects", "feuilles", "equipementsRequis"):
        list_of(lesson, field, identifier)
    for field in ("enseignementId", "coursId", "regime", "typeSalleRequis"):
        if lesson[field] is not None and not identifier(lesson[field]):
            raise InputError(f"Valeur de leçon invalide dans {field}.")
    if lesson["type"] not in ("CM", "TD", "TP", "occupation") or not natural(lesson["effectif"]):
        raise InputError("Type ou effectif de leçon invalide.")
    if not integer(lesson["longueur"]) or lesson["longueur"] not in (1, 2):
        raise InputError("Longueur de leçon invalide.")
    if not isinstance(lesson["distanciel"], bool) or not isinstance(lesson["epinglee"], bool):
        raise InputError("Indicateur de leçon invalide.")
    for field in ("creneau", "salle"):
        value = lesson.get(field)
        if value is not None and (not isinstance(value, dict) or not integer(value.get("id"))):
            raise InputError(f"Référence invalide dans {field}.")
    if lesson["epinglee"] and not lesson.get("creneau"):
        raise InputError("Leçon épinglée sans créneau de référence.")


def validate_parameters(parameters):
    if not all(natural(parameters[key]) for key in (
        "maxMinutesJourGroupe", "maxMinutesJourEnseignant", "trajetDefautMinutes"
    )):
        raise InputError("Paramètres de durées invalides.")
    trips = parameters["trajets"]
    if not isinstance(trips, dict) or not all(isinstance(k, str) and natural(v) for k, v in trips.items()):
        raise InputError("Temps de trajet invalides.")


def validate_constraint(constraint):
    family, level = constraint["famille"], constraint["niveau"]
    if level not in ("DUR", "MOYEN", "SOUPLE") or not identifier(constraint["id"]):
        raise InputError("Niveau ou identifiant de contrainte invalide.")
    if level == "SOUPLE" and not natural(constraint["poids"]):
        raise InputError("Poids de contrainte invalide.")
    if family == "PLAGE":
        for key, predicate in (("lecons", identifier), ("creneaux", integer), ("salles", integer)):
            list_of(constraint, key, predicate)
        return
    if family not in ("PLAFOND", "REPARTITION", "ENSEMBLE"):
        raise InputError("Famille de contrainte inconnue.")
    if family == "PLAFOND" and (
        constraint["quoi"] not in ("SEANCES", "HEURES", "SEANCES_A_LA_SUITE")
        or not natural(constraint["seuil"])
    ):
        raise InputError("Plafond déclaré invalide.")
    if family == "REPARTITION" and not natural(constraint["ecart"]):
        raise InputError("Écart déclaré invalide.")
    if family == "ENSEMBLE" and constraint["relation"] not in (
        "EN_MEME_TEMPS", "JAMAIS_LE_MEME_JOUR", "JAMAIS_A_LA_SUITE"
    ):
        raise InputError("Relation déclarée inconnue.")
    for pack in records(constraint, "paquets"):
        list_of(pack, "a", identifier)
        if family == "ENSEMBLE":
            list_of(pack, "b", identifier)


def parse(instance, solution):
    """Contrôle les enveloppes et retourne des index prêts à évaluer."""
    if instance["schema_version"] != "instance.v1" or solution["schema_version"] != "solution.v1":
        raise InputError("Version d’instance ou de solution inconnue.")
    if not isinstance(instance["instance_id"], str) or not isinstance(instance["meta"], dict):
        raise InputError("Métadonnées d’instance invalides.")
    digest = instance["instance_hash"]
    if not re.fullmatch("[a-f0-9]{64}", digest) or solution["instance_hash"] != digest:
        raise InputError("Empreinte de solution incompatible avec l’instance.")
    if not isinstance(solution["solver"], str):
        raise InputError("Le nom du solveur doit être une chaîne.")
    problem = instance["problem"]
    slots = index(records(problem, "creneaux"), integer, "creneaux")
    rooms = index(records(problem, "salles"), integer, "salles")
    lessons = index(records(problem, "lecons"), lambda value: type(value) is str and bool(value), "lecons")
    for slot in slots.values():
        validate_slot(slot, slots)
    for key, room in rooms.items():
        rooms[key] = validate_room(room)
    for key, lesson in lessons.items():
        lesson = {"typeSalleRequis": None, "equipementsRequis": [], **lesson}
        validate_lesson(lesson)
        if lesson["epinglee"] and lesson["creneau"]["id"] not in slots:
            raise InputError("Créneau de référence inconnu pour une leçon épinglée.")
        lessons[key] = lesson
    for resource in records(problem, "ressources"):
        if resource["nature"] not in ("GROUPE", "ENSEIGNANT") or not identifier(resource["id"]):
            raise InputError("Ressource invalide.")
    for wish in records(problem, "voeux"):
        if (not identifier(wish["enseignantId"]) or not integer(wish["creneauId"])
                or wish["type"] not in ("INDISPONIBLE", "EVITER", "PREFERE")):
            raise InputError("Vœu invalide.")
    validate_parameters(problem["parametres"])
    weights = problem.get("poidsDesRegles", {})
    if not isinstance(weights, dict) or any(
        key not in {name for name, _ in WEIGHTS.values()} or not natural(value) or value > 1000
        for key, value in weights.items()
    ):
        raise InputError("Poids de règle inconnu ou hors limites.")
    for constraint in records({"declared": problem.get("contraintesDeclarees", [])}, "declared"):
        validate_constraint(constraint)
    for assignment in records(solution, "assignments"):
        if not isinstance(assignment["lesson_id"], str) or not all(
            assignment[key] is None or integer(assignment[key]) for key in ("slot_id", "room_id")
        ):
            raise InputError("Affectation invalide.")
    if "overcapacity" in solution:
        for row in records(solution, "overcapacity"):
            if (not isinstance(row["lesson_id"], str)
                    or not all(integer(row[key]) for key in ("slot_id", "room_id"))
                    or not natural(row["excess"]) or row["excess"] == 0
                    or not natural(row["excess_pct"])):
                raise InputError("Relevé de dépassement invalide.")
    return problem, slots, rooms, lessons

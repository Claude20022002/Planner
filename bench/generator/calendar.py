"""Familles synthétiques du calendrier et preuves des témoins plantés."""

from collections import Counter

from bench.verifier import verify

from .instance import assemble
from .specs import GenerationError

FAMILIES = ("staggered", "holidays", "volumes", "calendar_only")


def normalize_calendar(option):
    """Valide un nom de famille ou ses paramètres de génération."""
    if option is None:
        return None
    if isinstance(option, str):
        option = {"family": option}
    if not isinstance(option, dict) or option.keys() - {"family", "weeks", "missing"}:
        raise GenerationError("calendar attend une famille, éventuellement weeks et missing.")
    family, weeks = option.get("family"), option.get("weeks", 4)
    if family not in FAMILIES or type(weeks) is not int or not 2 <= weeks <= 62:
        raise GenerationError("Famille de calendrier inconnue ou nombre de semaines hors de 2 à 62.")
    missing = option.get("missing", False)
    if type(missing) is not bool or ("missing" in option and family != "volumes"):
        raise GenerationError("missing est un booléen réservé à la famille volumes.")
    config = dict(family=family, weeks=weeks)
    if family == "volumes":
        config["missing"] = missing
    return config


def staggered(problem, weeks):
    leaves = sorted({leaf for lesson in problem["lecons"]
                     for leaf in lesson["feuilles"] or lesson["groupesDirects"]})
    cohorts = {leaf: list(range(1 + i % 2, weeks + 1, 2)) for i, leaf in enumerate(leaves)}
    for lesson in problem["lecons"]:
        by_leaf = {str(leaf): cohorts[leaf] for leaf in lesson["feuilles"] or lesson["groupesDirects"]}
        if by_leaf:
            lesson["semainesParFeuille"] = by_leaf
            lesson["semaines"] = sorted({week for dates in by_leaf.values() for week in dates})


def volumes(problem, placements, weeks, missing):
    lessons = {l["id"]: l for l in problem["lecons"]}
    slots = {s["id"]: s for s in problem["creneaux"]}
    held, upper = Counter(), Counter()
    for a in placements:
        lesson, slot = lessons[a["lesson_id"]], slots[a["slot_id"]]
        teaching = lesson["enseignementId"]
        end = slot["finAvecSuivant"] if lesson["longueur"] == 2 else slot["fin"]
        held[teaching] += weeks * (end - slot["debut"])
        candidates = [
            (s["finAvecSuivant"] if lesson["longueur"] == 2 else s["fin"]) - s["debut"]
            for s in slots.values() if (lesson["regime"] is None or s["regime"] == lesson["regime"])
            and (lesson["longueur"] == 1 or s["suivantId"] is not None)
        ]
        upper[teaching] += weeks * max(candidates)
    selected = min(held)
    targets = dict(held)
    if missing:
        targets[selected] = upper[selected] + 61
    problem["volumes"] = [dict(enseignementId=key, minutes=targets[key]) for key in sorted(targets)]
    return [dict(enseignementId=key, held_minutes=held[key], target_minutes=targets[key],
                 upper_minutes=upper[key], minimum_missing_minutes=max(0, targets[key] - upper[key]),
                 missing_hours=(targets[key] - held[key] + 59) // 60)
            for key in sorted(targets)]


def calendar_only(problem, placements, weeks):
    rooms = {room["id"]: room for room in problem["salles"]}
    lessons = {lesson["id"]: lesson for lesson in problem["lecons"]}
    placed = next((a for a in placements if a["room_id"] is not None
                   and not lessons[a["lesson_id"]]["distanciel"]), None)
    if placed is None:
        raise GenerationError("calendar_only requiert un témoin avec une séance en salle.")
    slot = next(s for s in problem["creneaux"] if s["id"] == placed["slot_id"])
    room = rooms[placed["room_id"]]
    template = lessons[placed["lesson_id"]]
    teachers = set(template["enseignants"])
    leaves = set(template["feuilles"] or template["groupesDirects"])
    problem.update(creneaux=[dict(slot, suivantId=None, finAvecSuivant=None)], salles=[room],
                   ressources=[r for r in problem["ressources"]
                               if r["id"] in (teachers if r["nature"] == "ENSEIGNANT" else leaves)],
                   voeux=[], lecons=[])
    assignments = []
    for week in range(1, weeks + 1):
        key = f"calendar-{week}"
        lesson = dict(template, id=key, longueur=1, semaines=[week], epinglee=False)
        lesson.pop("creneau", None)
        lesson.pop("salle", None)
        problem["lecons"].append(lesson)
        assignments.append(dict(placed, lesson_id=key))
    proof = f"Sans calendrier : {weeks} séances en salle pour 1 créneau et 1 salle, donc {weeks} > 1."
    return assignments, proof


def apply_calendar(instance, config):
    """Date le témoin, chiffre les volumes et vérifie le résultat."""
    if instance["planted"] is None or "contraintesDeclarees" in instance["problem"]:
        raise GenerationError("calendar requiert un témoin et refuse les contraintes déclarées.")
    problem = instance["problem"]
    placements = instance["planted"]["assignments"]
    weeks, family = config["weeks"], config["family"]
    problem["calendrier"] = dict(semaines=weeks, joursFermes=[], cmParRang=False)
    proof, volume_proof = None, []
    if family == "staggered":
        staggered(problem, weeks)
    elif family == "holidays":
        if not placements:
            raise GenerationError("holidays requiert une séance à retirer d'une journée fermée.")
        first_slot = placements[0]["slot_id"]
        day = next(slot["jour"] for slot in problem["creneaux"] if slot["id"] == first_slot)
        problem["calendrier"]["joursFermes"] = [dict(semaine=week, jour=day) for week in range(2, weeks + 1, 2)]
    elif family == "volumes":
        if not placements:
            raise GenerationError("volumes requiert au moins un enseignement placé.")
        volume_proof = volumes(problem, placements, weeks, config["missing"])
    else:
        placements, proof = calendar_only(problem, placements, weeks)
    spec = dict(instance["meta"]["spec"], calendar=config)
    result = assemble(problem, spec, placements, expected="feasible")
    if proof:
        result["meta"]["without_calendar_proof"] = proof
    if volume_proof:
        result["meta"]["calendar_volume_proof"] = volume_proof
    if "context" in instance["meta"] and family != "calendar_only":
        result["meta"]["context"] = instance["meta"]["context"]
    witness = verify(result, result["planted"])
    if not witness["feasible"] or witness["medium_total"] != sum(row["missing_hours"] for row in volume_proof):
        raise GenerationError(f"Témoin de calendrier invalide : {witness['details']}.")
    return result

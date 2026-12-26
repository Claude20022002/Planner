"""Transformations E6 à E8 et correspondance des identifiants de solution."""

from copy import deepcopy
from random import Random

from .instance import assemble
from .specs import GenerationError


def rebuild(instance, problem, assignments, *, kind=None):
    spec = deepcopy(instance["meta"]["spec"])
    if kind:
        spec["variant"] = kind
    transforme = assemble(
        problem, spec, assignments,
        "unknown" if kind else instance["expected_feasibility"],
        None if kind else instance["meta"].get("infeasibility_proof"),
    )
    if not kind and "planted_inherited_violations" in instance["meta"]:
        transforme["meta"]["planted_inherited_violations"] = deepcopy(instance["meta"]["planted_inherited_violations"])
    return transforme


def permute(instance, seed):
    """Permute les listes du problème et celles du témoin éventuel."""
    rng = Random(seed)
    problem = deepcopy(instance["problem"])
    for key in ("creneaux", "salles", "voeux", "ressources", "lecons", "contraintesDeclarees"):
        if key in problem:
            rng.shuffle(problem[key])
    planted = instance["planted"]
    assignments = deepcopy(planted["assignments"]) if planted else None
    if assignments is not None:
        rng.shuffle(assignments)
    return rebuild(instance, problem, assignments)


def lookup(values, rng):
    previous = sorted(set(values))
    # Réserve une plage distincte afin qu'aucun identifiant ne reste identique.
    if previous and isinstance(previous[0], str):
        following = [f"r{i}" for i in range(1, len(previous) + 1)]
        while set(following).intersection(previous):
            following = [f"r{value}" for value in following]
    else:
        first = max(previous, default=0) + 1
        following = list(range(first, first + len(previous)))
    rng.shuffle(following)
    return dict(zip(previous, following))


def remap_assignments(assignments, mapping):
    return [
        {field: mapping.get(field, {}).get(value, value) for field, value in assignment.items()}
        for assignment in assignments
    ]


def relabel(instance, seed):
    """Renomme les identifiants et retourne la bijection du nouveau vers l'ancien."""
    problem = deepcopy(instance["problem"])
    slots, rooms, lessons = (problem[key] for key in ("creneaux", "salles", "lecons"))
    rng = Random(seed)
    slot_ids = lookup((s["id"] for s in slots), rng)
    references_salles = {r["id"] for r in rooms}
    references_salles.update(l["salle"]["id"] for l in lessons if l["epinglee"] and l.get("salle"))
    room_ids = lookup(references_salles, rng)
    lesson_ids = lookup((l["id"] for l in lessons), rng)
    group_ids = {r["id"] for r in problem["ressources"] if r["nature"] == "GROUPE"}
    group_ids.update(g for l in lessons for field in ("groupes", "groupesDirects", "feuilles") for g in l[field])
    groups = lookup(group_ids, rng)
    teachers = lookup((r["id"] for r in problem["ressources"] if r["nature"] == "ENSEIGNANT"), rng)
    campuses = lookup((r["campusId"] for r in rooms if r["campusId"] is not None), rng)
    courses = lookup((l["coursId"] for l in lessons), rng)
    teachings = lookup([l["enseignementId"] for l in lessons]
                       + [v["enseignementId"] for v in problem.get("volumes", ())], rng)
    leaf_keys = {str(old): str(new) for old, new in groups.items()}
    for slot in slots:
        slot["id"] = slot_ids[slot["id"]]
        slot["suivantId"] = slot_ids.get(slot["suivantId"])
    for room in rooms:
        room["id"] = room_ids[room["id"]]
        room["campusId"] = campuses.get(room["campusId"])
    for wish in problem["voeux"]:
        wish["enseignantId"] = teachers.get(wish["enseignantId"], wish["enseignantId"])
        wish["creneauId"] = slot_ids.get(wish["creneauId"], wish["creneauId"])
    for resource in problem["ressources"]:
        ids = groups if resource["nature"] == "GROUPE" else teachers
        resource["id"] = ids.get(resource["id"], resource["id"])
    for lesson in lessons:
        lesson["id"] = lesson_ids[lesson["id"]]
        lesson["coursId"] = courses[lesson["coursId"]]
        lesson["enseignementId"] = teachings[lesson["enseignementId"]]
        for field in ("groupes", "groupesDirects", "feuilles"):
            lesson[field] = [groups[g] for g in lesson[field]]
        if "semainesParFeuille" in lesson:
            lesson["semainesParFeuille"] = {
                leaf_keys[leaf]: weeks for leaf, weeks in lesson["semainesParFeuille"].items()
            }
        lesson["enseignants"] = [teachers.get(t, t) for t in lesson["enseignants"]]
        for field, ids in (("creneau", slot_ids), ("salle", room_ids)):
            if lesson.get(field):
                ref = lesson[field]
                ref["id"] = ids.get(ref["id"], ref["id"])
    for volume in problem.get("volumes", ()):
        volume["enseignementId"] = teachings[volume["enseignementId"]]
    for constraint in problem.get("contraintesDeclarees", []):
        for field, ids in (("lecons", lesson_ids), ("salles", room_ids), ("creneaux", slot_ids)):
            if field in constraint:
                constraint[field] = [ids.get(v, v) for v in constraint[field]]
        for pack in constraint.get("paquets", []):
            for field in ("a", "b"):
                if field in pack:
                    pack[field] = [lesson_ids.get(v, v) for v in pack[field]]
    parameters = problem["parametres"]
    if parameters.get("trajets"):
        parameters["trajets"] = {
            "-".join(map(str, sorted(campuses.get(c, c) for c in map(int, route.split("-"))))): duration
            for route, duration in parameters["trajets"].items()
        }
    mapping = dict(lesson_id=lesson_ids, slot_id=slot_ids, room_id=room_ids)
    planted = instance["planted"]
    assignments = remap_assignments(planted["assignments"], mapping) if planted else None
    reverse = {field: {new: old for old, new in ids.items()} for field, ids in mapping.items()}
    return rebuild(instance, problem, assignments), reverse


def restore_solution(solution, mapping, instance):
    """Rétablit les références d'une solution renommée dans l'instance d'origine."""
    restored = dict(solution, instance_hash=instance["instance_hash"],
                    assignments=remap_assignments(solution["assignments"], mapping))
    if "overcapacity" in solution:
        remapped = remap_assignments(solution["overcapacity"], mapping)
        restored["overcapacity"] = sorted(remapped, key=lambda row: row["lesson_id"])
    return restored


def perturb(instance, solution, kind, seed):
    """Crée une nouvelle instance et recense les leçons touchées par l'événement."""
    problem = deepcopy(instance["problem"])
    rng = Random(seed)
    slots = {s["id"]: s for s in problem["creneaux"]}
    lessons = {l["id"]: l for l in problem["lecons"]}
    if solution["instance_hash"] != instance["instance_hash"]:
        raise GenerationError("La solution ne correspond pas à l’instance.")
    placed = sorted(
        (a for a in solution["assignments"] if a["lesson_id"] in lessons and a["slot_id"] in slots),
        key=lambda a: a["lesson_id"],
    )
    if not placed:
        raise GenerationError("La perturbation requiert une solution avec des leçons placées.")
    if kind == "lesson_added":
        added = deepcopy(lessons[rng.choice(placed)["lesson_id"]])
        new_id = "ajout-1"
        while new_id in lessons:
            new_id += "-1"
        added.update(id=new_id, epinglee=False)
        added.pop("creneau", None)
        added.pop("salle", None)
        problem["lecons"].append(added)
        touched = [new_id]
    elif kind == "room_closed":
        room_ids = sorted({a["room_id"] for a in placed if a["room_id"] is not None})
        if not room_ids:
            raise GenerationError("La perturbation requiert une salle occupée.")
        rid = rng.choice(room_ids)
        problem["salles"] = [r for r in problem["salles"] if r["id"] != rid]
        touched = [a["lesson_id"] for a in placed if a["room_id"] == rid]
        for lesson in lessons.values():
            if (lesson.get("salle") or {}).get("id") == rid:
                lesson.pop("salle")
                lesson.pop("creneau", None)
                lesson["epinglee"] = False
        for constraint in problem.get("contraintesDeclarees", []):
            if rid in constraint.get("salles", []):
                constraint["salles"].remove(rid)
    elif kind in ("teacher_absent_day", "new_unavailability"):
        touched = block_teacher(problem, placed, slots, lessons, kind, rng)
    else:
        raise GenerationError(f"Perturbation inconnue : {kind}")
    return rebuild(instance, problem, None, kind=kind), touched


def occupied_slots(assignment, lessons, slots):
    sid = assignment["slot_id"]
    following = slots[sid]["suivantId"] if lessons[assignment["lesson_id"]]["longueur"] == 2 else None
    return {sid, following} if following is not None else {sid}


def block_teacher(problem, placed, slots, lessons, kind, rng):
    candidates = [a for a in placed if lessons[a["lesson_id"]]["enseignants"]]
    if not candidates:
        raise GenerationError("La perturbation requiert un enseignant affecté.")
    selected = rng.choice(candidates)
    teacher = rng.choice(sorted(lessons[selected["lesson_id"]]["enseignants"]))
    if kind == "teacher_absent_day":
        day = slots[selected["slot_id"]]["jour"]
        blocked = {s["id"] for s in slots.values() if s["jour"] == day}
    else:
        blocked = {rng.choice(sorted(occupied_slots(selected, lessons, slots)))}
    problem["voeux"] = [
        w for w in problem["voeux"] if not (w["enseignantId"] == teacher and w["creneauId"] in blocked)
    ]
    problem["voeux"].extend(dict(enseignantId=teacher, creneauId=s, type="INDISPONIBLE") for s in sorted(blocked))
    return [a["lesson_id"] for a in placed if teacher in lessons[a["lesson_id"]]["enseignants"]
            and occupied_slots(a, lessons, slots).intersection(blocked)]

"""Instances universitaires réelles d'ITC-2007 (CB-CTT, université d'Udine, cours anonymes) converties en instance.v1.

Les fichiers .ctt et .ectt (format étendu d'OptHub, lu de la même façon : ROOM_CONSTRAINTS ignorées, comme en UD2) restent hors
du dépôt (aucune licence jointe). Différences avec le problème d'origine, assumées : capacité dure ici (molle là-bas : un cours plus
grand que la plus grande salle prend sa capacité) ; objectif de Planner, pas celui d'ITC-2007, sauf avec `poids_ud2` (MOT-16) :
s02 approche les jours minimaux (5), s04 les cours isolés (2), les autres règles valent 0 ; la stabilité de salle reste ignorée.
Les bornes publiées ne s'appliquent donc pas à C ; `itc_cost` recalcule le coût d'ITC-2007 d'une solution, et `ecrire_solution`
la rend au format officiel (« cours salle jour période »), pour le validateur d'Udine.
    python -m bench.public.cbctt comp01.ctt sortie.json
"""
from __future__ import annotations

import json
import pathlib
import sys
from collections import defaultdict

from bench.generator.instance import problem_hash, tensions
from bench.verifier.inputs import WEIGHTS

# Poids alignés sur le coût UD2 (question 13 du plan MOT-16) ; défaut de Planner sans cette option
POIDS_UD2 = {nom: {"s02_distinct_days": 5, "s04_gaps": 2}.get(code, 0) for code, (nom, _) in WEIGHTS.items()}

# Ceschia, Di Gaspero, Schaerf (arXiv 2201.07525), tableau 13 : borne inférieure et meilleur coût connus (formulation UD2).
# Repère interne de MOT-14 ; les meilleures connues du benchmark public se lisent dans manifeste.json (OptHub : comp05 283, comp12 289)
KNOWN = {"comp01": (5, 5), "comp02": (24, 24), "comp03": (58, 64), "comp04": (35, 35), "comp05": (247, 284), "comp06": (27, 27),
         "comp07": (6, 6), "comp08": (37, 37), "comp09": (96, 96), "comp10": (4, 4), "comp11": (0, 0), "comp12": (248, 294),
         "comp13": (59, 59), "comp14": (51, 51), "comp15": (58, 62), "comp16": (18, 18), "comp17": (56, 56), "comp18": (61, 61),
         "comp19": (57, 57), "comp20": (4, 4), "comp21": (74, 74)}
DEVELOPMENT = [f"comp{i:02d}" for i in range(1, 22, 2)]  # les numéros pairs restent scellés pour le verdict


def parse(path) -> dict:
    """Lit le format .ctt (sections COURSES, ROOMS, CURRICULA, UNAVAILABILITY_CONSTRAINTS)."""
    head, sections, current = {}, defaultdict(list), None
    for line in pathlib.Path(path).read_text(encoding="latin-1").splitlines():
        line = line.strip()
        if not line or line == "END.":
            continue
        if line.endswith(":") and line[:-1].isupper():
            current = line[:-1]
        elif current is None:
            key, value = line.split(":", 1)
            head[key.strip()] = value.strip()
        else:
            sections[current].append(line.split())
    return {"days": int(head["Days"]), "periods": int(head["Periods_per_day"]),
            "courses": {c[0]: {"teacher": c[1], "lectures": int(c[2]), "min_days": int(c[3]), "students": int(c[4])} for c in sections["COURSES"]},
            "rooms": {r[0]: int(r[1]) for r in sections["ROOMS"]}, "curricula": {c[0]: c[2:] for c in sections["CURRICULA"]},
            "unavailable": [(u[0], int(u[1]), int(u[2])) for u in sections["UNAVAILABILITY_CONSTRAINTS"]]}


def convert(path, poids_ud2: bool = False) -> dict:
    """Instance du banc ; `poids_ud2` aligne les poids sur le coût officiel (MOT-16), sans changer l'instance de MOT-14 par défaut."""
    raw, name = parse(path), pathlib.Path(path).stem
    number = {kind: {key: i + 1 for i, key in enumerate(sorted(keys))} for kind, keys in (
        ("teacher", {c["teacher"] for c in raw["courses"].values()}), ("course", raw["courses"]), ("room", raw["rooms"]), ("group", raw["curricula"]))}
    slot_id = lambda day, period: day * raw["periods"] + period + 1  # noqa: E731
    slots = [{"id": slot_id(d, p), "jour": d + 1, "debut": 480 + 60 * p, "fin": 540 + 60 * p, "rang": p + 1, "regime": "initiale",
              "suivantId": slot_id(d, p + 1) if p + 1 < raw["periods"] else None, "finAvecSuivant": 600 + 60 * p if p + 1 < raw["periods"] else None}
             for d in range(raw["days"]) for p in range(raw["periods"])]
    biggest, members = max(raw["rooms"].values()), defaultdict(list)
    for curriculum, courses in raw["curricula"].items():
        for course in courses:
            members[course].append(number["group"][curriculum])
    lessons, clipped = [], []
    for key, course in raw["courses"].items():
        groups = sorted(members[key]) or [100000 + number["course"][key]]
        if course["students"] > biggest:
            clipped.append(key)
        for i in range(course["lectures"]):
            # Indisponibilité propre au cours : portée par un second « enseignant » fictif, un par cours
            lessons.append({"id": f"{key}-{i + 1}", "enseignementId": number["course"][key], "coursId": number["course"][key], "type": "TD",
                            "regime": "initiale", "longueur": 1, "enseignants": [number["teacher"][course["teacher"]], 50000 + number["course"][key]],
                            "groupesDirects": groups, "groupes": groups, "feuilles": groups, "effectif": min(course["students"], biggest),
                            "typeSalleRequis": None, "equipementsRequis": [], "distanciel": False, "epinglee": False})
    problem = {"creneaux": slots, "lecons": lessons,
               "salles": [{"id": number["room"][k], "nom": f"Salle {number['room'][k]}", "capacite": v, "type": "salle", "equipements": [], "campusId": 1}
                          for k, v in raw["rooms"].items()],
               "voeux": [{"enseignantId": 50000 + number["course"][c], "creneauId": slot_id(d, p), "type": "INDISPONIBLE"} for c, d, p in raw["unavailable"]],
               "ressources": [{"nature": "GROUPE", "id": i} for i in number["group"].values()],
               "parametres": {"maxMinutesJourGroupe": 1440, "maxMinutesJourEnseignant": 1440, "trajetDefautMinutes": 0, "trajets": {}},
               "poidsDesRegles": dict(POIDS_UD2) if poids_ud2 else {}}
    rho = tensions(problem)
    spec = {"source": "ITC-2007 CB-CTT", "clipped": clipped, **({"poids": "UD2"} if poids_ud2 else {})}
    meta = {"scenario": name, "tension": "real", "seed": 0, "generator_version": "cbctt-1", "spec": spec,
            **rho, "rho": max(rho.values()), "n_lessons": len(lessons), "n_slots": len(slots), "n_rooms": len(raw["rooms"]),
            "n_teachers": len(number["teacher"]), "n_leaf_groups": len(number["group"]), "n_students": sum(c["students"] for c in raw["courses"].values()),
            "n_subjects": len(raw["courses"])}
    return {"schema_version": "instance.v1", "instance_id": f"cbctt-{name}" + ("-ud2" if poids_ud2 else ""), "instance_hash": problem_hash(problem),
            "meta": meta, "problem": problem, "planted": None, "expected_feasibility": "unknown"}


def ecrire_solution(path, solution: dict) -> str:
    """Solution au format officiel d'ITC-2007 : une ligne « cours salle jour période » par leçon placée (jour et période depuis 0)."""
    raw = parse(path)
    salles = sorted(raw["rooms"])
    lignes = []
    for item in solution["assignments"]:
        if item["slot_id"] is None or item["room_id"] is None:
            continue  # une leçon non placée n'a pas de ligne : le validateur la compte en violation
        slot = item["slot_id"] - 1
        lignes.append(f"{item['lesson_id'].rsplit('-', 1)[0]} {salles[item['room_id'] - 1]} {slot // raw['periods']} {slot % raw['periods']}")
    return "\n".join(lignes) + "\n"


def lire_solution(path, texte: str) -> dict:
    """Solution officielle relue en affectations du banc ; les leçons d'un cours sont numérotées dans l'ordre des lignes.

    Comme le validateur d'Udine, une ligne hors format (ex. « Cost: 64 » ajouté par un solveur) est écartée et rendue dans `ignorees`."""
    raw = parse(path)
    salle = {nom: i + 1 for i, nom in enumerate(sorted(raw["rooms"]))}
    vues, affectations, ignorees = defaultdict(int), [], []
    for ligne in texte.split("\n"):
        champs = ligne.split()
        if not champs:
            continue
        if len(champs) != 4 or champs[0] not in raw["courses"] or champs[1] not in salle or not (champs[2] + champs[3]).isdigit():
            ignorees.append(ligne.strip())
            continue
        cours, nom, jour, periode = champs
        vues[cours] += 1
        affectations.append({"lesson_id": f"{cours}-{vues[cours]}", "slot_id": int(jour) * raw["periods"] + int(periode) + 1, "room_id": salle[nom]})
    return {"assignments": affectations, "ignorees": ignorees}


def itc_cost(path, solution: dict) -> dict:
    """Coût ITC-2007 (UD2) d'une solution : capacité, jours minimaux, cours isolés, stabilité de salle."""
    raw = parse(path)
    rooms = {i + 1: raw["rooms"][k] for i, k in enumerate(sorted(raw["rooms"]))}
    placed = defaultdict(list)
    for item in solution["assignments"]:
        course, slot = item["lesson_id"].rsplit("-", 1)[0], item["slot_id"] - 1
        placed[course].append((slot // raw["periods"], slot % raw["periods"], item["room_id"]))
    capacity = sum(max(0, raw["courses"][c]["students"] - rooms[r]) for c, items in placed.items() for _, _, r in items)
    days = sum(5 * max(0, raw["courses"][c]["min_days"] - len({d for d, _, _ in items})) for c, items in placed.items())
    stability = sum(len({r for _, _, r in items}) - 1 for items in placed.values())
    isolated = 0
    for courses in raw["curricula"].values():
        taken = {(d, p) for c in courses for d, p, _ in placed[c]}
        isolated += sum(2 for d, p in taken if (d, p - 1) not in taken and (d, p + 1) not in taken)
    return {"capacity": capacity, "min_days": days, "isolated": isolated, "stability": stability, "total": capacity + days + stability + isolated}


if __name__ == "__main__":
    pathlib.Path(sys.argv[2]).write_text(json.dumps(convert(sys.argv[1]), ensure_ascii=False), encoding="utf8")

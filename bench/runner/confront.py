"""Confronte le vérificateur indépendant au score natif du solveur, règle par règle (rendez-vous R1).

Toutes les leçons sont épinglées à une affectation aléatoire ou plantée : le solveur ne cherche rien, il note.
    python -m bench.runner.confront <sortie.json> <nombre de cas>
"""
from __future__ import annotations

import collections
import copy
import json
import pathlib
import random
import sys

from bench.adapters.timefold.service import ServiceError, SolverService
from bench.generator import generate
from bench.verifier import verify

NAMES = {"h01_room_clash": "Salle déjà occupée", "h02_teacher_clash": "Enseignant déjà pris", "h03_group_clash": "Groupe déjà pris",
         "h04_capacity": "Capacité de la salle", "h05_room_type": "Type de salle", "h06_equipment": "Équipements de la salle",
         "h07_room_required": "Salle requise en présentiel", "h08_regime": "Grille du régime", "h09_two_slots": "Deux créneaux consécutifs",
         "h10_unavailable": "Enseignant indisponible", "h11_daily_minutes": "Heures maximales par jour",
         "h12_travel": "Temps de trajet entre campus", "s01_one_campus": "Un seul campus par jour pour un groupe",
         "s02_distinct_days": "Séances d'un enseignement sur des jours différents", "s03_cm_first": "CM avant TD et TP du même module",
         "s04_gaps": "Journées sans trous", "s05_avoid": "Vœu : créneau à éviter", "s07_remote_room": "Pas de salle en distanciel",
         "s08_room_size": "Salle à la taille du groupe", "s09_room_change": "Même salle pour deux cours qui se suivent"}
WEIGHT = {"s01_one_campus": 10, "s02_distinct_days": 20, "s03_cm_first": 5, "s04_gaps": 5, "s05_avoid": 3, "s06_preferred": 1,
          "s07_remote_room": 5, "s08_room_size": 1, "s09_room_change": 2}


def normalize_ids(problem: dict) -> None:
    """Défauts connus de CX-01 au 2 déc. (à retirer après correction) : identifiants textuels, groupes sans hiérarchie."""
    teaching = {}
    leaves = {}
    for lesson in problem["lecons"]:
        lesson["enseignementId"] = teaching.setdefault(lesson["enseignementId"], len(teaching) + 1)
        for group in lesson["groupesDirects"]:
            leaves[group] = set(lesson["feuilles"])
        for leaf in lesson["feuilles"]:
            leaves.setdefault(leaf, {leaf})
    for lesson in problem["lecons"]:
        own = [leaves[g] for g in lesson["groupesDirects"]]
        lesson["groupes"] = sorted(g for g, mine in leaves.items() if any(mine <= o or o <= mine for o in own))


def corrupt(problem: dict, rng: random.Random) -> None:
    """Sort l'instance des cas faciles : équipements, distanciel, second campus, régime, co-enseignants, indisponibilités."""
    for index, room in enumerate(problem["salles"]):
        room["campusId"] = 1 + index % 3
        room["equipements"] = ["projecteur"] if rng.random() < 0.5 else []
    teachers = sorted({t for lesson in problem["lecons"] for t in lesson["enseignants"]})
    for lesson in problem["lecons"]:
        if rng.random() < 0.2:
            lesson["equipementsRequis"] = ["projecteur"]
        if rng.random() < 0.1:
            lesson["distanciel"] = True
        if rng.random() < 0.1:
            lesson["regime"] = "alternance"
        if rng.random() < 0.15:
            lesson["enseignants"] = sorted({*lesson["enseignants"], rng.choice(teachers)})
        if rng.random() < 0.3:
            lesson["typeSalleRequis"] = None
        if rng.random() < 0.1:
            lesson["effectif"] += rng.randrange(200)
    for _ in range(40):
        problem["voeux"].append({"enseignantId": rng.choice(teachers), "creneauId": rng.choice(problem["creneaux"])["id"],
                                 "type": rng.choice(["INDISPONIBLE", "EVITER", "PREFERE"])})
    unique = {(v["enseignantId"], v["creneauId"], v["type"]): v for v in problem["voeux"]}
    problem["voeux"] = list(unique.values())
    problem["parametres"].update(maxMinutesJourGroupe=rng.choice([240, 300, 480]), maxMinutesJourEnseignant=rng.choice([180, 360]),
                                 trajetDefautMinutes=rng.choice([30, 45, 90]), trajets={"1-2": rng.choice([20, 60, 90])})


def compare(service, instance: dict, assign: dict) -> tuple[dict, dict]:
    problem = copy.deepcopy(instance["problem"])
    for lesson in problem["lecons"]:
        slot, room = assign[lesson["id"]]
        lesson.update(epinglee=True, creneau={"id": slot}, salle=None if room is None else {"id": room})
    from bench.generator.instance import problem_hash
    digest = problem_hash(problem)
    solution = {"schema_version": "solution.v1", "instance_hash": digest, "solver": "fuzz",
                "assignments": [{"lesson_id": k, "slot_id": s, "room_id": r} for k, (s, r) in assign.items()]}
    report = verify({**instance, "problem": problem, "instance_hash": digest}, solution)
    state = service.solve(problem, 5, poll=0.05)["state"]
    native = {v["contrainte"]: v for v in state.get("violations") or []}
    gaps = {}
    for code, name in NAMES.items():
        expected = report["hard"].get(code, 0) if code[0] == "h" else report["soft"].get(code, 0) * WEIGHT[code]
        found = -native.get(name, {"dur": 0, "souple": 0})["dur" if code[0] == "h" else "souple"]
        if expected != found:
            gaps[code] = [expected, found]
    soft = sum(WEIGHT[c] * n * (1 if c == "s06_preferred" else -1) for c, n in report["soft"].items() if c in WEIGHT)
    if soft != state["souple"]:
        gaps["souple_total"] = [soft, state["souple"]]
    if report["hard_total"] != -state["dur"]:
        gaps["dur_total"] = [report["hard_total"], -state["dur"]]
    return gaps, report


def main() -> int:
    target, count = pathlib.Path(sys.argv[1]), int(sys.argv[2])
    from bench.generator.instance import problem_hash
    tally, examples, seen = collections.Counter(), {}, collections.Counter()
    with SolverService(limits="free") as service:
        for case in range(count):
            rng = random.Random(case)
            instance = generate(f"{rng.choice(['S1', 'S2'])}-{rng.choice(['easy', 'medium', 'tight'])}", seed=case + 1)
            normalize_ids(instance["problem"])
            planted = case % 5 == 0
            if planted:
                assign = {a["lesson_id"]: (a["slot_id"], a["room_id"]) for a in instance["planted"]["assignments"]}
            else:
                corrupt(instance["problem"], rng)
                instance["instance_hash"] = problem_hash(instance["problem"])
                slots, rooms = [c["id"] for c in instance["problem"]["creneaux"]], [r["id"] for r in instance["problem"]["salles"]]
                assign = {x["id"]: (rng.choice(slots), None if rng.random() < 0.1 else rng.choice(rooms)) for x in instance["problem"]["lecons"]}
            try:
                gaps, report = compare(service, instance, assign)
            except ServiceError as error:
                gaps, report = {"http": [0, error.status]}, {"hard": {}, "soft": {}}
            seen.update(k for part in ("hard", "soft") for k, v in report[part].items() if v)
            tally["cas"] += 1
            tally["plantes"] += planted
            tally["plantes_non_faisables"] += planted and report.get("feasible") is False
            tally["cas_en_ecart"] += bool(gaps)
            for code, pair in gaps.items():
                tally["ecart:" + code] += 1
                examples.setdefault(code, {"case": case, "attendu_trouve": pair})
    result = {"bilan": dict(tally), "regles_exercees": dict(seen), "exemples": examples}
    target.write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf8")
    print(json.dumps(result, ensure_ascii=True, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main())

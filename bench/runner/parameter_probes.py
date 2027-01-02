"""Sondes du point d'étape du 3 décembre (état des lieux, aucun code de production modifié) : capacité, durées, grilles, pauses, pas de temps.

    python -m bench.runner.parameter_probes results/audit/2026-12-03-parametres.json
"""
from __future__ import annotations

import copy
import json
import pathlib
import sys
from hashlib import sha256

from bench import kernel
from bench.adapters.milp_model import profile_instance
from bench.adapters.timefold.engine import to_solution
from bench.adapters.timefold.service import ServiceError, SolverService
from bench.generator import generate
from bench.generator.instance import problem_hash
from bench.runner.cells import IMAGES
from bench.verifier import verify


def slot(key, begin, minutes, rank, day=1, regime="initiale", following=None):
    return {"id": key, "jour": day, "debut": begin, "fin": begin + minutes, "rang": rank, "regime": regime, "suivantId": following and following[0],
            "finAvecSuivant": following and following[1]}


def lesson(key, **more):
    return {"id": key, "enseignementId": 1, "coursId": 1, "type": "TD", "regime": "initiale", "longueur": 1, "enseignants": [1], "groupes": [1], "groupesDirects": [1],
            "feuilles": [1], "effectif": 20, "typeSalleRequis": None, "equipementsRequis": [], "distanciel": False, "epinglee": False, **more}


def room(key, seats, **more):
    return {"id": key, "nom": f"S{key}", "capacite": seats, "type": "cours", "equipements": [], "campusId": 1, **more}


def instance(slots, rooms, lessons):
    problem = {"creneaux": slots, "salles": rooms, "voeux": [], "ressources": [{"nature": "GROUPE", "id": 1}], "lecons": lessons, "poidsDesRegles": {},
               "parametres": {"maxMinutesJourGroupe": 600, "maxMinutesJourEnseignant": 600, "trajetDefautMinutes": 0, "trajets": {}}}
    return {"schema_version": "instance.v1", "instance_id": sha256(json.dumps(problem).encode()).hexdigest()[:8], "instance_hash": problem_hash(problem), "meta": {"scenario": "probe", "tension": "probe", "seed": 1},
            "planted": None, "expected_feasibility": "unknown", "problem": problem}


def probe(service, name, case) -> dict:
    out = {"case": name}
    try:
        state = service.solve(profile_instance(case, "core")["problem"], 5)["state"]
        report = verify(profile_instance(case, "core"), to_solution(case, state, "x"))
        out["timefold"] = {"annonce": state.get("score"), "salles": [x.get("salleId") for x in state["lecons"]], "faisable": report["feasible"],
                           "dur": {k: v for k, v in report["hard"].items() if v}, "erreur": (state.get("erreur") or "")[:120]}
    except ServiceError as error:
        out["timefold"] = {"http": error.status, "corps": str(error)[:160]}
    record, _ = kernel.solve(case, 3, 1, 1)
    out["noyau"] = {"statut": record["status"], "erreur": record["error"] and record["error"][:160]}
    return out


def step_cost(step: int) -> dict:
    """S3-medium et S4-medium, mêmes leçons, départs possibles tous les `step` minutes (créneaux qui se chevauchent) : seule la grille change."""
    out = {}
    for spec in ("S3-medium", "S4-medium"):
        case = copy.deepcopy(generate(spec, seed=201))
        problem = case["problem"]
        old = {c["id"]: c for c in problem["creneaux"]}
        days = sorted({c["jour"] for c in old.values()})
        begin, end = min(c["debut"] for c in old.values()), max(c["fin"] for c in old.values())
        length = old[next(iter(old))]["fin"] - old[next(iter(old))]["debut"]
        slots, key = [], 100000
        for day in days:
            for rank, start in enumerate(range(begin, end - length + 1, step)):
                key += 1
                slots.append({"id": key, "jour": day, "debut": start, "fin": start + length, "rang": rank + 1, "regime": "initiale", "suivantId": None, "finAvecSuivant": None})
        by = {(s["jour"], s["debut"]): s for s in slots}
        for s in slots:
            follow = by.get((s["jour"], s["fin"]))
            if follow:
                s["suivantId"], s["finAvecSuivant"] = follow["id"], follow["fin"]
        problem["creneaux"] = slots
        problem["voeux"] = [{**v, "creneauId": s["id"]} for v in problem["voeux"] for s in slots
                            if s["jour"] == old[v["creneauId"]]["jour"] and s["debut"] < old[v["creneauId"]]["fin"] and old[v["creneauId"]]["debut"] < s["fin"]]
        case["instance_hash"] = problem_hash(problem)
        record, _ = kernel.solve(case, 15, 1, 1)
        rooms = len(problem["salles"])
        out[spec] = {"creneaux": len(slots), "couples_lecon_creneau_salle": len(problem["lecons"]) * len(slots) * rooms, "statut": record["status"],
                     "premier_s": record["t_first"] and round(record["t_first"], 2), "evaluations_par_s": round(record["nodes_or_iterations"] / 13), "C": record["objective"], "erreur": record["error"]}
    return out


def main() -> int:
    one = [slot(1, 480, 60, 1), slot(2, 540, 60, 2)]
    cases = {
        "20 élèves, seule salle 18 places": instance(one, [room(1, 18)], [lesson("a")]),
        "20 élèves, salles 18 et 20": instance(one, [room(1, 18), room(2, 20)], [lesson("a")]),
        "deux groupes de 20 ensemble, salles 18 et 20, un créneau": instance(one[:1], [room(1, 18), room(2, 20)],
                                                                     [lesson("a"), lesson("b", enseignants=[2], groupes=[2], groupesDirects=[2], feuilles=[2], enseignementId=2)]),
        "durées 55, 90 et 120 min dans la même grille": instance([slot(1, 480, 55, 1), slot(2, 535, 90, 2), slot(3, 625, 120, 3)], [room(1, 30)],
                                                           [lesson(str(i), enseignementId=i) for i in range(3)]),
        "séance de trois créneaux": instance([slot(1, 480, 60, 1), slot(2, 540, 60, 2), slot(3, 600, 60, 3)], [room(1, 30)], [lesson("a", longueur=3)]),
        "grilles qui se chevauchent, même groupe": instance([slot(1, 480, 60, 1), slot(2, 510, 60, 1, regime="continue")], [room(1, 30)],
                                                         [lesson("a"), lesson("b", regime="continue", enseignementId=2)]),
        "deux créneaux autour d'une pause de 30 min": instance([slot(1, 480, 60, 1, following=(2, 630)), slot(2, 570, 60, 2)], [room(1, 30)], [lesson("a", longueur=2)]),
    }
    with SolverService(image=IMAGES["planner-fix"]) as service:
        results = [probe(service, name, case) for name, case in cases.items()]
    for line in results:
        print(json.dumps(line, ensure_ascii=False))
    steps = {f"{step} min": step_cost(step) for step in (60, 30, 15, 5)}
    print(json.dumps(steps, ensure_ascii=False, indent=1))
    pathlib.Path(sys.argv[1]).write_text(json.dumps({"sondes": results, "pas_de_temps": steps}, ensure_ascii=False, indent=1) + "\n", encoding="utf8", newline="\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())

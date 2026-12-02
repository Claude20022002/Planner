"""Le score natif dépend-il de l'ordre des leçons ? Et cette dépendance fait-elle échouer un calcul réel ?

Partie 1 : même affectation épinglée, listes de leçons mélangées. Partie 2 : calculs réels sur des instances multi-campus tendues.
    python -m bench.runner.tie_order <sortie.json>
"""
from __future__ import annotations

import collections
import copy
import json
import pathlib
import random
import sys

from bench.adapters.timefold.service import SolverService
from bench.generator import generate
from bench.runner.confront import corrupt, normalize_ids


def native(service, problem, seconds=5):
    state = service.solve(problem, seconds, poll=0.05)["state"]
    return {v["contrainte"]: (v["dur"], v["souple"]) for v in state.get("violations") or []}, state


def part_one(service) -> dict:
    cases, changed, rules, example = 0, 0, collections.Counter(), None
    for seed in range(1, 21):
        rng = random.Random(seed)
        problem = generate("S1-tight", seed=seed)["problem"]
        normalize_ids(problem)
        corrupt(problem, rng)
        for lesson in problem["lecons"]:
            lesson.update(epinglee=True, creneau={"id": rng.choice(problem["creneaux"])["id"]}, salle={"id": rng.choice(problem["salles"])["id"]})
        results = []
        for order in range(4):
            shuffled = copy.deepcopy(problem)
            random.Random(order).shuffle(shuffled["lecons"])
            results.append(native(service, shuffled)[0])
        cases += 1
        differing = {k for r in results for k in r if any(x.get(k) != results[0].get(k) for x in results)}
        changed += bool(differing)
        rules.update(differing)
        if differing and not example:
            example = {"seed": seed, "valeurs": {k: [r.get(k) for r in results] for k in sorted(differing)}}
    return {"cas": cases, "score_change_selon_l_ordre": changed, "regles": dict(rules), "exemple": example}


def part_two(service) -> dict:
    outcomes, errors = collections.Counter(), []
    for seed in range(1, 13):
        rng = random.Random(seed)
        problem = generate("S2-tight", seed=seed)["problem"]
        normalize_ids(problem)
        corrupt(problem, rng)
        for lesson in problem["lecons"]:
            lesson["distanciel"] = False
        problem["salles"] = problem["salles"][:max(3, len(problem["salles"]) // 2)]
        state = native(service, problem, 10)[1]
        outcomes[state["statut"]] += 1
        if state.get("erreur"):
            errors.append({"seed": seed, "erreur": state["erreur"][:600]})
    return {"issues": dict(outcomes), "erreurs": errors[:4], "nombre_d_erreurs": len(errors)}


def main() -> int:
    with SolverService(limits="free") as service:
        result = {"ordre": part_one(service), "calculs": part_two(service)}
    pathlib.Path(sys.argv[1]).write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf8")
    print(json.dumps(result, ensure_ascii=True, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main())

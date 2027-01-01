"""Essai d'enchaînement (calibration, hors verdict) : CP-SAT donne un premier planning valide, le solveur de Planner l'améliore.

Budget total égal à celui du pilote. Aucune ligne du solveur n'est modifiée : le planning est envoyé comme départ à chaud.
    python -m bench.runner.hybrid_probe <sortie.jsonl> <budget total en s> <part de CP-SAT en s> S3-tight:1 S4-tight:1 ...
"""
from __future__ import annotations

import json
import pathlib
import sys
from time import perf_counter

from bench.adapters import cpsat, timefold
from bench.generator import generate
from bench.runner.cells import IMAGES, MANY


def attempt(name: str, seed: int, budget: float, share: float) -> dict:
    instance = generate(name, seed=seed)
    began = perf_counter()
    first, witness = cpsat.solve(instance, share, MANY, seed)
    spent = perf_counter() - began
    line = {"spec": name, "seed": seed, "lessons": instance["meta"]["n_lessons"], "cpsat_status": first["status"], "cpsat_objective": first["objective"],
            "cpsat_seconds": round(spent, 1)}
    rest = max(10, int(budget - spent))
    second, _ = timefold.solve(instance, rest, 1, seed, warm_start=witness, image=IMAGES["planner-fix"], solver="planner-fix")
    line.update(planner_status=second["status"], planner_objective=second["objective"], planner_seconds=round(second["t_total"], 1),
                invalid=second["invalid"], error=second["error"], hard={k: v for k, v in second["hard_violations"].items() if v},
                total_seconds=round(spent + second["t_total"], 1))
    return line


def main() -> int:
    target, budget, share = pathlib.Path(sys.argv[1]), float(sys.argv[2]), float(sys.argv[3])
    for item in sys.argv[4:]:
        name, seed = item.split(":")
        line = attempt(name, int(seed), budget, share)
        with target.open("a", encoding="utf8", newline="\n") as out:
            out.write(json.dumps(line, ensure_ascii=False) + "\n")
        print(json.dumps(line, ensure_ascii=True), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())

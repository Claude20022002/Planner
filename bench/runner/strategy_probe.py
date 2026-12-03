"""Essai de stratégies de départ (jeu de développement, hors verdict) : même budget total, même solveur, seul le départ change.

    python -m bench.runner.strategy_probe <sortie.jsonl> <budget> S3-tight:101 ...
Stratégies : alone (construction de Timefold), witness (premier planning valide), witness_soft (idem, coûts de créneau minimisés).
"""
from __future__ import annotations

import json
import os
import pathlib
import sys
from time import perf_counter

from bench.adapters import cpsat, timefold
from bench.generator import generate
from bench.proto.feasible_first import start
from bench.public.cbctt import convert
from bench.runner.cells import IMAGES

THREADS = 2
CBCTT = pathlib.Path("../instances-publiques/cbctt")
STRATEGIES = os.environ.get("STRATEGIES", "alone,witness,witness_soft").split(",")


def one(instance: dict, name: str, seed: int, strategy: str, budget: float) -> dict:
    if strategy == "cpsat":
        record, _ = cpsat.solve(instance, budget, THREADS, seed)
        return {"spec": name, "seed": seed, "strategy": strategy, "witness_objective": None, "witness_seconds": 0, "status": record["status"],
                "objective": record["objective"], "bound": record["bound"], "first": record["t_first"], "total": record["t_total"],
                "invalid": record["invalid"], "hard": {}, "error": record["error"]}
    began, witness, first = perf_counter(), None, {}
    if strategy != "alone":
        witness, first = start(instance, budget / 3, THREADS, seed, soft=strategy == "witness_soft")
    spent = perf_counter() - began
    record, _ = timefold.solve(instance, max(10, int(budget - spent)), 1, seed, warm_start=witness, image=IMAGES["planner-fix"], solver="planner-fix")
    return {"spec": name, "seed": seed, "strategy": strategy, "lessons": instance["meta"]["n_lessons"], "witness": bool(witness),
            "witness_seconds": round(spent, 1), "witness_objective": first.get("objective"), "status": record["status"], "objective": record["objective"],
            "first": record["t_first"], "best": record["t_best"], "total": round(spent + (record["t_total"] or 0), 1), "invalid": record["invalid"],
            "hard": {k: v for k, v in record["hard_violations"].items() if v}, "iterations": record["nodes_or_iterations"], "error": record["error"]}


def main() -> int:
    target, budget = pathlib.Path(sys.argv[1]), float(sys.argv[2])
    for item in sys.argv[3:]:
        name, seed = item.split(":")
        instance = convert(CBCTT / f"{name}.ctt") if name.startswith("comp") else generate(name, seed=int(seed))
        for strategy in STRATEGIES:
            line = one(instance, name, int(seed), strategy, budget)
            with target.open("a", encoding="utf8", newline="\n") as out:
                out.write(json.dumps(line, ensure_ascii=False) + "\n")
            print(name, seed, strategy, line["status"], line["objective"], "témoin", line["witness_objective"], line["witness_seconds"], "s", line["hard"], flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())

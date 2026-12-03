"""Campagne d'amélioration du noyau (développement, hors verdict) : stratégies de CX-10 et Kempe close de CX-13, puis marge de capacité. Un fil, graines déjà vues (201 à 203).

    python -m bench.runner improve
Les critères sont écrits avant la mesure : docs/REFERENCE_SOLVERS_STUDY.md, § 1 quater. Les stratégies d'une même instance se suivent, pour que la dérive de la
machine les touche toutes. Les numéros pairs d'ITC-2007 sont refusés par `starts.load`.
"""
from __future__ import annotations

import json
import os
import pathlib

from bench import kernel
from bench.adapters.milp_model import profile_instance
from bench.runner.margin_effect import variant
from bench.runner.starts import load
from bench.verifier import verify

STRATEGIES = ("filtre", "base", "etalonnage", "descente", "guide", "kempe")
ABLATION_BUDGET, MARGIN_BUDGET = 60, 30
FACTORS = (1.0, 0.95)


def cells() -> list[dict]:
    specs = [(f"private-{n}-{t}", g) for n in (300, 800, 2000) for t in ("medium", "tight") for g in (201, 202)]
    specs += [("comp03", 1), ("comp07", 1), ("comp13", 1), ("S4-tight", 201)]
    out = [{"set": "ablation", "spec": s, "seed": g, "run": k, "variant": v, "factor": 1.0, "margin": False}
           for k in (1, 2) for s, g in specs for v in STRATEGIES]
    private = [(f"private-{n}-{t}", g) for n in (300, 800, 2000) for t in ("easy", "medium", "tight") for g in (201, 202, 203)]
    out += [{"set": "margin", "spec": s, "seed": g, "run": k, "variant": "filtre", "factor": f, "margin": m}
            for k in (1, 2) for f in FACTORS for s, g in private for m in (False, True)]
    return out


def key(cell: dict) -> str:
    return "{set}/{spec}/{seed}/{run}/{variant}/{factor}/{margin}".format(**cell)


def run(cell: dict) -> dict:
    instance = load(cell)
    if cell["set"] == "margin":
        instance = variant(instance, cell["factor"], cell["margin"])
    budget = ABLATION_BUDGET if cell["set"] == "ablation" else MARGIN_BUDGET
    record, solution = kernel.solve(instance, budget, 1, 1000 * cell["seed"] + cell["run"], _ablation=cell["variant"])
    report = verify(profile_instance(instance, "core"), solution) if solution else None
    line = {**cell, "budget": budget, "lessons": len(instance["problem"]["lecons"]), "instance_hash": instance["instance_hash"], "status": record["status"],
            "invalid": record["invalid"], "objective": record["objective"], "error": record["error"], "first": record["t_first"], "best": record["t_best"],
            "evaluations": record["nodes_or_iterations"]}
    if cell["set"] == "margin":
        line.update(overcapacity=report and len(report["overcapacity"]), cost=report and report["soft"]["s10_overcapacity"], avoidable=report and report["avoidable"],
                    worst_pct=report and max((r["excess_pct"] for r in report["overcapacity"]), default=0))
    return line


def main(campaign: str, estimate: bool = False) -> int:
    host = os.environ.get("BENCH_HOST_ID", "poste-1")
    path = pathlib.Path("results/raw") / (f"{campaign}.jsonl" if host == "poste-1" else f"{campaign}.{host}.jsonl")
    done = {key(json.loads(x)) for x in path.read_text(encoding="utf8").splitlines()} if path.exists() else set()
    todo = [c for c in cells() if key(c) not in done]
    seconds = sum((ABLATION_BUDGET if c["set"] == "ablation" else MARGIN_BUDGET) + 2 for c in todo)
    print(f"{len(cells())} cellules, {len(todo)} à faire, {seconds / 60:.0f} min environ", flush=True)
    if estimate:
        return 0
    kernel.compiler()
    for index, cell in enumerate(todo, 1):
        line = {**run(cell), "host_id": host, "campaign": campaign}
        with path.open("a", encoding="utf8", newline="\n") as out:
            out.write(json.dumps(line, ensure_ascii=False) + "\n")
        print(f"[{index}/{len(todo)}] {key(cell)} : {line['status']} C={line['objective']} {line['error'] or ''}", flush=True)
    return 0

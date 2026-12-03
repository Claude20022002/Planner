"""Effet de la marge de capacité (développement, hors verdict) : mêmes instances du supérieur privé, places réduites, sans puis avec marge.

    python -m bench.runner.margin_effect <sortie.jsonl> <secondes> <facteur de places>
"""
from __future__ import annotations

import copy
import json
import os
import pathlib
import sys

from bench import kernel
from bench.adapters.milp_model import profile_instance
from bench.generator.instance import problem_hash
from bench.verifier import verify

FOLDER = pathlib.Path(os.environ.get("BENCH_INSTANCES", "../instances-mot14"))
DEFAULT = {"amphi": {"relative_pct": 10, "places": 5}, "salle": {"relative_pct": 10, "places": 5}}  # labo : strict (chef, 3 déc.)


def variant(instance: dict, factor: float, margin: bool) -> dict:
    out = copy.deepcopy(instance)
    for room in out["problem"]["salles"]:
        if room["type"] != "labo":
            room["capacite"] = max(1, round(room["capacite"] * factor))
        if margin and room["type"] in DEFAULT:
            room["tolerance"] = dict(DEFAULT[room["type"]])
    out["instance_hash"] = problem_hash(out["problem"])
    return out


def main() -> int:
    target, seconds, factor = pathlib.Path(sys.argv[1]), float(sys.argv[2]), float(sys.argv[3])
    kernel.compiler()
    for path in sorted(FOLDER.glob("private-*-20[123].json")):
        source = json.loads(path.read_text(encoding="utf8"))
        for margin in (False, True):
            instance = variant(source, factor, margin)
            record, solution = kernel.solve(instance, seconds, 1, 1)
            report = verify(profile_instance(instance, "core"), solution) if solution else None
            line = {"instance": path.stem, "factor": factor, "margin": margin, "status": record["status"], "invalid": record["invalid"], "objective": record["objective"], "error": record["error"],
                    "first": record["t_first"], "overcapacity": report and len(report["overcapacity"]), "cost": report and report["soft"]["s10_overcapacity"],
                    "avoidable": report and report["avoidable"], "worst_pct": report and max((r["excess_pct"] for r in report["overcapacity"]), default=0),
                    "no_room": sum(not any(r["type"] == x["typeSalleRequis"] or x["typeSalleRequis"] is None for r in instance["problem"]["salles"] if r["capacite"] + (0 if not margin or "tolerance" not in r else min(r["capacite"] * 10 // 100, 5)) >= x["effectif"]) for x in instance["problem"]["lecons"])}
            with target.open("a", encoding="utf8", newline="\n") as out:
                out.write(json.dumps(line, ensure_ascii=False) + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())

"""Essai d'OR-Tools (Java) : preuve et explication d'infaisabilité par POST /timetables/preuve, mémoire du conteneur comprise.

    python -m bench.runner.proof_probe <sortie.jsonl> [image] [--arena]
Faute grave cherchée : une preuve rendue sur une instance faisable par construction.
"""
from __future__ import annotations

import json
import os
import pathlib
import sys
import time

from bench.adapters.milp_model import profile_instance
from bench.adapters.timefold.service import ServiceError, SolverService
from bench.generator import generate
from bench.generator.specs import VARIANTS, normalize

FOLDER = pathlib.Path(os.environ.get("BENCH_INSTANCES", "../instances-mot14"))


def cases():
    for scenario in ("S1", "S2", "S3", "S4"):
        for variant in VARIANTS:
            yield f"{scenario}-medium/{variant}", "infeasible", generate({**normalize(f"{scenario}-medium"), "variant": variant}, seed=201)
    yield "comp01", "unknown", json.loads((FOLDER / "comp01.json").read_text(encoding="utf8"))
    for scenario in ("S2", "S3", "S4", "S5", "S6"):
        for campuses in (1, 2):
            yield f"{scenario}-tight/{campuses}c", "feasible", generate({**normalize(f"{scenario}-tight"), "n_campus": campuses}, seed=201)
    for path in sorted(FOLDER.glob("private-*-tight-20[12].json")):
        yield path.stem, "feasible", json.loads(path.read_text(encoding="utf8"))


def main() -> int:
    image = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else "planner-solver:mot-14-ortools"
    out = pathlib.Path(sys.argv[1])  # --arena : tas à 35 %, deux arènes natives
    env = {"MALLOC_ARENA_MAX": "2"} if "--arena" in sys.argv else {}
    opts = "-XX:MaxRAMPercentage=35" if "--arena" in sys.argv else None
    with SolverService(limits="vps", image=image, env=env, java_opts=opts) as service:
        print("démarrage", round(service.startup_seconds, 1), "s ; mémoire", service.peak_mb(), "Mio", flush=True)
        for name, expected, instance in cases():
            body = {**profile_instance(instance, "core")["problem"]}
            began = time.perf_counter()
            try:
                answer = service.call("POST", "/timetables/preuve", body, timeout=60)
            except ServiceError as error:
                answer = {"verdict": f"HTTP {error.status}", "corps": str(error)[:200]}
            except OSError as error:
                answer = {"verdict": f"SANS REPONSE {type(error).__name__}", "oom": service.oom_killed()}
            line = {"case": name, "expected": expected, "lessons": len(body["lecons"]), "wall": round(time.perf_counter() - began, 2), "peak_mb": service.peak_mb(), **answer}
            with out.open("a", encoding="utf8", newline="\n") as file:
                file.write(json.dumps(line, ensure_ascii=False) + "\n")
            bad = expected == "feasible" and answer["verdict"] == "INFAISABLE"
            print("FAUTE" if bad else "", name, answer["verdict"], line["wall"], "s preuve", answer.get("secondesPreuve"), "essais", answer.get("essais"),
                  answer.get("raisons", [])[:4], line["peak_mb"], "Mio", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())

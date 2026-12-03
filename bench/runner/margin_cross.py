"""Deux écritures indépendantes de la marge (noyau Java, règles Timefold) notent-elles pareil le même planning ?

    python -m bench.runner.margin_cross [image]
Le noyau résout des instances à marge ; son planning, entièrement épinglé, est noté par le service. Égalité exigée : dur 0, C = P − souple, mêmes dépassements.
"""
from __future__ import annotations

import sys
import tempfile
from pathlib import Path
from random import Random
from subprocess import run

from bench import kernel
from bench.adapters.milp_model import profile_instance
from bench.adapters.timefold.service import SolverService
from bench.generator import generate
from bench.generator.specs import normalize
from bench.kernel.export import exporter
from bench.margin import overcapacity
from bench.verifier import verify


def squeeze(instance: dict, seed: int, factor: float = 0.93) -> dict:
    """Retire des places à toutes les salles, donne une marge aux salles ordinaires et aux amphis ; les labos restent stricts."""
    rng = Random(seed)
    for room in instance["problem"]["salles"]:
        if room["type"] == "labo":
            continue
        room["capacite"] = max(1, round(room["capacite"] * factor))
        room["tolerance"] = {"relative_pct": 10, "places": 5}
        if rng.random() < 0.3:
            room["hard_cap"] = room["capacite"] + rng.randint(0, 6)
    return instance


def main() -> int:
    image, bad = sys.argv[1] if len(sys.argv) > 1 else "planner-solver:mot-14-marge", 0
    kernel.compiler()
    with SolverService(limits="free", image=image) as service:
        for spec, campuses, seed in (("S1-tight", 1, 211), ("S1-tight", 2, 212), ("S2-medium", 1, 213), ("S2-tight", 2, 214), ("S3-tight", 1, 215), ("S3-medium", 2, 216)):
            instance = squeeze(generate({**normalize(spec), "n_campus": campuses}, seed=seed), seed)
            with tempfile.TemporaryDirectory(dir=kernel.TRAVAIL) as folder:
                index = exporter(instance, Path(folder) / "x.n1", "core", None)
                out = run(kernel.commande(Path(folder) / "x.n1", "--seconds", 4, "--seed", 1), capture_output=True, text=True, encoding="utf-8", check=True)
            result = kernel.lire_resultat(out.stdout, index)[0]
            if result["status_claimed"] != "feasible":
                print(spec, campuses, "sans planning", result.get("error"), flush=True)
                continue
            prepared = profile_instance(instance, "core")["problem"]
            placed = {a["lesson_id"]: a for a in result["assignments"]}
            problem = {**prepared, "lecons": [{**x, "epinglee": True, "creneau": {"id": placed[x["id"]]["slot_id"]}, "salle": placed[x["id"]]["room_id"] and {"id": placed[x["id"]]["room_id"]}}
                                              for x in prepared["lecons"]]}
            state = service.solve(problem, 5)["state"]
            empty = {"schema_version": "solution.v1", "instance_hash": instance["instance_hash"], "solver": "x", "assignments": [{"lesson_id": k, "slot_id": None, "room_id": None} for k in placed]}
            preferred = verify(profile_instance(instance, "core"), empty)["preferred_max"]
            mine = [(d["lesson_id"], d["slot_id"], d["room_id"], d["excess"], d["excess_pct"]) for d in overcapacity(instance["problem"], result["assignments"])]
            theirs = [(d["leconId"], d["creneauId"], d["salleId"], d["places"], d["pourcent"]) for d in state["depassements"]]
            ok = state["dur"] == 0 and preferred - state["souple"] == result["native_objective"] and sorted(mine) == sorted(theirs)
            bad += not ok
            print("ok " if ok else "ECART", spec, campuses, "C", result["native_objective"], "Timefold", preferred - state["souple"], "dur", state["dur"],
                  "dépassements", len(mine), "coût", result["overcapacity_cost"], flush=True)
    return bad


if __name__ == "__main__":
    sys.exit(main())

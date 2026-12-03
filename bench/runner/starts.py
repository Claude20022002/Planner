"""Campagne des départs (développement, hors verdict) : même budget total, un fil, seul le départ change.

    python -m bench.runner starts      (bruit, puis choix de la règle : graines 201 à 203, puis confirmation : 301 à 303, jamais vues)
    python -m bench.runner.starts --export <profil du supérieur privé> <dossier>   (sur le poste : le profil ne le quitte pas)
Stratégies : alone (Timefold), exact (CP-SAT valide d'abord, puis Timefold), kernel_start (noyau 3 s, puis Timefold), kernel (noyau seul).
Les instances du supérieur privé et d'ITC-2007 sont lues dans BENCH_INSTANCES ; les numéros pairs d'ITC-2007 sont refusés (scellés).
"""
from __future__ import annotations

import json
import os
import pathlib
import sys
from time import perf_counter

from bench import kernel
from bench.adapters import timefold
from bench.adapters.milp_model import profile_instance
from bench.generator import generate
from bench.proto.feasible_first import Unsupported, start
from bench.public.cbctt import DEVELOPMENT, convert
from bench.runner.cells import IMAGES
from bench.verifier import verify
from bench.verifier.inputs import WEIGHTS

FOLDER = pathlib.Path(os.environ.get("BENCH_INSTANCES", "../instances-mot14"))
STRATEGIES = ("alone", "exact", "kernel_start", "kernel")
SIZES, TENSIONS, BUDGET = (300, 800, 2000), ("easy", "medium", "tight"), 60
KERNEL_START = 3


def cells(_: str = "starts") -> list[dict]:
    """Trois jeux : design (choisir la règle), noise (répétitions à l'identique), confirm (ouvert une fois la règle écrite)."""
    def grid(label: str, seeds: tuple, public: bool) -> list[dict]:
        specs = [(f"private-{n}-{t}", g) for g in seeds for n in SIZES for t in TENSIONS]
        specs += [(f"S{k}-{t}", seeds[0]) for k in (3, 4, 5) for t in ("easy", "tight")]
        specs += [(name, 1) for name in DEVELOPMENT] if public else []
        return [{"set": label, "spec": spec, "seed": g, "strategy": s, "repeat": 1} for spec, g in specs for s in STRATEGIES]
    noise = [{"set": "noise", "spec": spec, "seed": g, "strategy": s, "repeat": k} for k in range(2, 6)
             for spec, g in (("S3-tight", 201), ("S4-easy", 201), ("private-800-tight", 201), ("comp05", 1)) for s in ("alone", "kernel")]
    return grid("design", (201, 202, 203), True) + noise + grid("confirm", (301, 302, 303), False)


def key(cell: dict) -> str:
    return "{spec}/{seed}/{strategy}/{repeat}".format(**cell)


def load(cell: dict) -> dict:
    name, seed = cell["spec"], cell["seed"]
    if name.startswith("S"):
        return generate(name, seed=seed)
    if name.startswith("comp") and name not in DEVELOPMENT:
        raise ValueError(f"{name} : instance scellée")
    return json.loads((FOLDER / (f"{name}.json" if name.startswith("comp") else f"{name}-{seed}.json")).read_text(encoding="utf8"))


def _curve(record: dict, instance: dict, offset: float) -> list:
    """Coût C au fil du temps total, solutions complètes et sans conflit seulement."""
    if record["solver"] == "kernel":
        return [[round(offset + t, 2), c] for t, c, _ in record["trajectory"] or []]
    prepared = profile_instance(instance, "core")
    empty = {"schema_version": "solution.v1", "instance_hash": instance["instance_hash"], "solver": "x",
             "assignments": [{"lesson_id": x["id"], "slot_id": None, "room_id": None} for x in prepared["problem"]["lecons"]]}
    name, default = WEIGHTS["s06_preferred"]
    shift = verify(prepared, empty)["preferred_max"] * prepared["problem"]["poidsDesRegles"].get(name, default)
    lessons = len(prepared["problem"]["lecons"])
    return [[round(offset + t, 2), shift - soft] for t, hard, _, soft, placed in record["trajectory"] or [] if hard == 0 and placed == lessons]


def run(cell: dict) -> dict:
    instance, seed = load(cell), cell["seed"] * 10 + cell["repeat"]
    line = {**cell, "lessons": instance["meta"]["n_lessons"], "rho": round(instance["meta"]["rho"], 3), "budget": BUDGET, "instance_hash": instance["instance_hash"],
            "start_seconds": 0.0, "start_objective": None, "proof": None}
    began, warm, strategy = perf_counter(), None, cell["strategy"]
    if strategy == "kernel":
        kernel.compiler()
        record, _ = kernel.solve(instance, BUDGET, 1, seed)
        spent = 0.0
    else:
        if strategy == "kernel_start":
            kernel.compiler()
            began = perf_counter()
            first, warm = kernel.solve(instance, KERNEL_START, 1, seed)
            line["start_objective"] = first["objective"]
        elif strategy == "exact":
            try:
                warm, info = start(instance, BUDGET / 3, 1, seed)
                line.update(start_objective=info["objective"], proof=info.get("proof"))
            except Unsupported as error:
                line["proof"] = f"refus : {error}"
        spent = perf_counter() - began if strategy != "alone" else 0.0
        record, _ = timefold.solve(instance, max(10, round(BUDGET - spent)), 1, seed, warm_start=warm, image=IMAGES["planner-fix"], solver="planner-fix")
    line.update(start_seconds=round(spent, 2), started=warm is not None, status=record["status"], invalid=record["invalid"], objective=record["objective"],
                first=record["t_first"] and round(spent + record["t_first"], 2), total=round(spent + (record["t_total"] or 0), 1),
                evaluations=record["nodes_or_iterations"], hard={k: v for k, v in (record["hard_violations"] or {}).items() if v},
                error=record["error"], peak_rss_mb=record["peak_rss_mb"], curve=_curve(record, instance, spent))
    return line


def main(campaign: str, estimate: bool = False) -> int:
    host = os.environ.get("BENCH_HOST_ID", "poste-1")
    path = pathlib.Path("results/raw") / (f"{campaign}.jsonl" if host == "poste-1" else f"{campaign}.{host}.jsonl")
    done = {key(json.loads(x)) for x in path.read_text(encoding="utf8").splitlines()} if path.exists() else set()
    todo = [c for c in cells(campaign) if key(c) not in done]
    print(f"{len(cells(campaign))} cellules, {len(todo)} à faire, {len(todo) * (BUDGET + 9) / 60:.0f} min environ", flush=True)
    if estimate:
        return 0
    for index, cell in enumerate(todo, 1):
        line = {**run(cell), "host_id": host, "campaign": campaign}
        with path.open("a", encoding="utf8", newline="\n") as out:
            out.write(json.dumps(line, ensure_ascii=False) + "\n")
        print(f"[{index}/{len(todo)}] {key(cell)} : {line['status']} C={line['objective']} départ={line['start_objective']} en {line['start_seconds']} s {line['error'] or ''}", flush=True)
    return 0


def export(profile: str, target: str) -> None:
    data, folder = json.loads(pathlib.Path(profile).read_text(encoding="utf8")), pathlib.Path(target)
    folder.mkdir(parents=True, exist_ok=True)
    for size in SIZES:
        for tension in TENSIONS:
            for seed in (201, 202, 203, 301, 302, 303):
                instance = generate({"scenario": "private_higher_ed", "students": size, "tension": tension, "profile": data}, seed=seed)
                (folder / f"private-{size}-{tension}-{seed}.json").write_text(json.dumps(instance, ensure_ascii=False), encoding="utf8")
    for name in DEVELOPMENT:
        (folder / f"{name}.json").write_text(json.dumps(convert(f"../instances-publiques/cbctt/{name}.ctt"), ensure_ascii=False), encoding="utf8")


if __name__ == "__main__":
    export(sys.argv[2], sys.argv[3])

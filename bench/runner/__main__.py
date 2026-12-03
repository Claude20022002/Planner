"""Exécuteur des campagnes : séquentiel, reprise possible, un run_record par ligne ajoutée à results/raw/<campagne>.jsonl.

    python -m bench.runner <campagne> [--estimate]
"""
from __future__ import annotations

import argparse
import importlib
import json
import os
import pathlib
import platform
import subprocess
import sys
import time

import psutil

from bench.adapters.records import validate_record
from bench.runner.cells import CAMPAIGNS, IMAGES, PLANNERS, Cell, instance_of

RAW = pathlib.Path("results/raw")
DEVELOPMENT = ("starts", "improve")  # campagnes de développement : bench.runner.starts, bench.runner.improve


def environment() -> dict:
    """Machine, logiciels et charge au moment de la campagne (contrat, règles d'ingénierie)."""
    from importlib.metadata import version
    git = subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
    dirty = subprocess.run(["git", "status", "--porcelain", "bench", "docs/PROTOCOL.md"], capture_output=True, text=True).stdout.strip()
    return {"cpu": platform.processor(), "cores": psutil.cpu_count(), "ram_gb": round(psutil.virtual_memory().total / 2**30, 1), "os": platform.platform(),
            "python": platform.python_version(), "git_sha": git, "git_dirty": bool(dirty), "cpu_percent": psutil.cpu_percent(interval=3),
            "libraries": {n: version(n) for n in ("ortools", "highspy", "pulp", "numpy", "scipy")},
            "images": {k: subprocess.run(["docker", "image", "inspect", v, "--format", "{{.Id}}"], capture_output=True, text=True).stdout.strip()
                       for k, v in IMAGES.items()}}


def run(cell: Cell, campaign: str, git_sha: str) -> dict:
    instance = instance_of(cell)
    if cell.solver in PLANNERS:
        from bench.adapters import timefold
        record, solution = timefold.solve(instance, cell.time_limit, cell.threads, cell.seed, cell.profile,
                                          image=IMAGES[cell.solver], limits=cell.limits, solver=cell.solver)
    else:
        module = importlib.import_module(f"bench.adapters.{cell.solver}")
        record, solution = module.solve(instance, cell.time_limit, cell.threads, cell.seed, cell.profile)
    record.update(run_id=cell.key(), host_id=os.environ.get("BENCH_HOST_ID", "poste-1"), campaign=f"{campaign}/{cell.experiment}", git_sha=git_sha, permutation_id=cell.permutation)
    validate_record(record)
    if solution is not None:
        folder = RAW / "solutions" / campaign
        folder.mkdir(parents=True, exist_ok=True)
        (folder / f"{cell.key()}.json").write_text(json.dumps(solution, separators=(",", ":")), encoding="utf8")
    return record


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("campaign", choices=sorted([*CAMPAIGNS, *DEVELOPMENT]))
    parser.add_argument("--estimate", action="store_true")
    args = parser.parse_args()
    if args.campaign in DEVELOPMENT:
        return importlib.import_module(f"bench.runner.{args.campaign}").main(args.campaign, args.estimate)
    cells = CAMPAIGNS[args.campaign]()
    # Un fichier par machine : les résultats du poste ne doivent pas faire sauter des calculs sur le serveur
    host = os.environ.get("BENCH_HOST_ID", "poste-1")
    name = args.campaign if host == "poste-1" else f"{args.campaign}.{host}"
    path = RAW / f"{name}.jsonl"
    done = {json.loads(line)["run_id"] for line in path.read_text(encoding="utf8").splitlines()} if path.exists() else set()
    todo = [c for c in cells if c.key() not in done]
    worst = sum(c.time_limit + 14 for c in todo)
    print(f"{len(cells)} cellules, {len(todo)} à faire, {worst / 60:.0f} min au plus", flush=True)
    if args.estimate:
        return 0
    RAW.mkdir(parents=True, exist_ok=True)
    env = environment()
    with (RAW / f"{name}.env.jsonl").open("a", encoding="utf8", newline="\n") as out:
        out.write(json.dumps({"at": time.strftime("%Y-%m-%dT%H:%M:%S"), **env}, ensure_ascii=False) + "\n")
    print(f"charge de la machine au départ : {env['cpu_percent']} %", flush=True)
    for index, cell in enumerate(todo, 1):
        record = run(cell, args.campaign, env["git_sha"])
        with path.open("a", encoding="utf8", newline="\n") as out:
            out.write(json.dumps(record, ensure_ascii=False) + "\n")
        print(f"[{index}/{len(todo)}] {cell.spec} g{cell.seed} {cell.solver} t{cell.threads} : {record['status']} C={record['objective']} "
              f"borne={record['bound']} t={record['t_total'] and round(record['t_total'], 1)} {record['error'] or ''}", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())

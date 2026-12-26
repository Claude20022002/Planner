"""Confirmation d'`etalonnage` sur graines neuves (401 à 403), critères dans docs/REFERENCE_SOLVERS_STUDY.md, § 1 quinquies.

    python -m bench.runner reconfirm
    python -m bench.runner.reconfirm --export <profil du supérieur privé> <dossier>   (sur le poste)
"""
from __future__ import annotations

import json
import pathlib
import sys

from bench.generator import generate
from bench.runner import improve

VARIANTS = ("filtre", "etalonnage")
SEEDS, SIZES, TENSIONS = (401, 402, 403), (300, 800, 2000), ("easy", "medium", "tight")


def cells() -> list[dict]:
    specs = [(f"private-{n}-{t}", g) for g in SEEDS for n in SIZES for t in TENSIONS] + [(f"S{k}-{t}", 401) for k in (3, 4, 5) for t in ("easy", "tight")]
    return [{"set": "ablation", "spec": s, "seed": g, "run": k, "variant": v, "factor": 1.0, "margin": False} for k in (1, 2) for s, g in specs for v in VARIANTS]


def main(campaign: str, estimate: bool = False) -> int:
    improve.cells = cells
    return improve.main(campaign, estimate)


def export(profile: str, target: str) -> None:
    data, folder = json.loads(pathlib.Path(profile).read_text(encoding="utf8")), pathlib.Path(target)
    folder.mkdir(parents=True, exist_ok=True)
    for seed in SEEDS:
        for size in SIZES:
            for tension in TENSIONS:
                instance = generate({"scenario": "private_higher_ed", "students": size, "tension": tension, "profile": data}, seed=seed)
                (folder / f"private-{size}-{tension}-{seed}.json").write_text(json.dumps(instance, ensure_ascii=False), encoding="utf8")


if __name__ == "__main__":
    export(sys.argv[2], sys.argv[3])

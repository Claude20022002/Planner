"""Cellules des campagnes : une cellule = une instance, un solveur, des réglages. Identité stable, donc reprise possible."""
from __future__ import annotations

import os
from dataclasses import asdict, dataclass
from functools import lru_cache
from hashlib import sha256

from bench.generator import generate, permute
from bench.generator.specs import normalize

IMAGES = {"planner": "planner-solver:mot-14", "planner-fix": "planner-solver:mot-14-fix"}
PLANNERS = tuple(IMAGES)
ORACLES = ("cpsat", "highs", "cbc")
MANY = int(os.environ.get("BENCH_THREADS_MAX", "8"))


@dataclass(frozen=True)
class Cell:
    """Une exécution à faire."""
    experiment: str
    spec: str
    seed: int
    solver: str
    threads: int = 1
    time_limit: int = 60
    profile: str = "core"
    limits: str = "vps"
    n_campus: int = 1
    variant: str | None = None
    permutation: int | None = None
    repeat: int = 0

    def key(self) -> str:
        return sha256(repr(sorted(asdict(self).items())).encode()).hexdigest()[:20]


@lru_cache(maxsize=64)
def build(spec: str, seed: int, n_campus: int, variant: str | None, permutation: int | None) -> dict:
    """Instance d'une cellule (mise en cache : une même instance sert à plusieurs solveurs)."""
    instance = generate({**normalize(spec), "n_campus": n_campus, "variant": variant}, seed=seed)
    return instance if permutation is None else permute(instance, permutation)


def instance_of(cell: Cell) -> dict:
    return build(cell.spec, cell.seed, cell.n_campus, cell.variant, cell.permutation)


def smoke() -> list[Cell]:
    return [Cell("smoke", "S1-easy", 1, s, threads=t, time_limit=20) for s, t in (("planner", 1), ("planner-fix", 1), ("cpsat", MANY), ("highs", 1), ("cbc", 1))]


def pilot() -> list[Cell]:
    """Trois graines de calibration, S1 à S4, deux campus compris : ordre de grandeur et bruit, jamais le verdict."""
    cells = []
    for scenario, limit in (("S1", 30), ("S2", 45), ("S3", 60), ("S4", 60)):
        for tension in ("easy", "tight"):
            for seed in (1, 2, 3):
                cells += [Cell("pilot", f"{scenario}-{tension}", seed, "planner-fix", time_limit=limit),
                          Cell("pilot", f"{scenario}-{tension}", seed, "cpsat", threads=MANY, time_limit=limit)]
    return cells


CAMPAIGNS = {"smoke": smoke, "pilot": pilot}

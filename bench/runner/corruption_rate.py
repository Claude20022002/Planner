"""Fréquence des échecs « Solver corruption » sur des instances ordinaires (faisables par construction) et infaisables.

    python -m bench.runner.corruption_rate <sortie.json> [image]
"""
from __future__ import annotations

import collections
import json
import pathlib
import sys

from bench.adapters.timefold import service as svc
from bench.generator import generate
from bench.generator.specs import normalize
from bench.runner.confront import normalize_ids

GRID = [("S1-tight", 1, None), ("S1-tight", 2, None), ("S2-tight", 1, None), ("S2-tight", 2, None), ("S3-tight", 1, None), ("S3-tight", 2, None),
        ("S1-tight", 1, "room_capacity"), ("S1-tight", 2, "room_capacity"), ("S1-tight", 2, "pigeonhole"), ("S1-tight", 1, "pigeonhole")]


def main() -> int:
    if len(sys.argv) > 2:
        svc.IMAGE = sys.argv[2]
    result = {"image": svc.image_digest(), "lignes": []}
    with svc.SolverService(limits="vps") as service:
        for name, campuses, variant in GRID:
            issues, scores, errors = collections.Counter(), [], collections.Counter()
            for seed in range(1, 6):
                spec = {**normalize(name), "n_campus": campuses, "variant": variant}
                try:
                    problem = generate(spec, seed=seed)["problem"]
                except ValueError as error:
                    issues["generation"] += 1
                    errors[str(error)[:80]] += 1
                    continue
                normalize_ids(problem)
                state = service.solve(problem, 12)["state"]
                issues[state["statut"]] += 1
                scores.append(state.get("score"))
                if state.get("erreur"):
                    errors[state["erreur"].splitlines()[0][:90]] += 1
            line = {"spec": name, "campus": campuses, "variante": variant, "issues": dict(issues), "scores": scores, "erreurs": dict(errors)}
            result["lignes"].append(line)
            print(json.dumps(line, ensure_ascii=True), flush=True)
    pathlib.Path(sys.argv[1]).write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf8")
    return 0


if __name__ == "__main__":
    sys.exit(main())

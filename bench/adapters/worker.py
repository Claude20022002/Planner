"""Point d'entrée interne isolant la construction et le solveur natif."""

from importlib import import_module
from pathlib import Path
import sys
from time import monotonic

from .milp_model import Matrix, NoCandidate, build_model
from .records import read_json, write_json

ENGINES = {
    "cpsat": "bench.adapters.cpsat.engine",
    "highs": "bench.adapters.highs.engine",
    "cbc": "bench.adapters.cbc.engine",
    "scip": "bench.adapters.scip.engine",
}


def execute(directory):
    request = read_json(directory / "request.json")
    start = request["started_monotonic"]
    build_start = monotonic()
    if request["solver"] == "cpsat":
        engine = import_module(ENGINES["cpsat"])
        return engine.optimize(request, directory, start, build_start)
    try:
        instance = request["instance"]
        profile = request["profile"]
        model = build_model(instance, profile)
    except NoCandidate:
        write_json(directory / "stage.json", dict(t_build=monotonic() - build_start, **Matrix().complexity()))
        return dict(status_claimed="infeasible")
    core = model if profile == "core" else build_model(instance, "core")
    write_json(directory / "stage.json", dict(t_build=monotonic() - build_start, **core.complexity()))
    if not model.variables:
        return dict(status_claimed="optimal", native_objective=0, bound=0, assignments=[], t_search=0,
                    t_first=monotonic() - start, t_best=monotonic() - start)
    remaining = max(0, request["limit"] - (monotonic() - start))
    if remaining == 0:
        return dict(status_claimed="timeout")
    engine = import_module(ENGINES[request["solver"]])
    return engine.optimize(model, request, remaining, directory, start)


def main():
    directory = Path(sys.argv[1])
    try:
        result = execute(directory)
    except MemoryError:
        result = dict(status_claimed="error", oom=True, error="Mémoire épuisée durant le calcul.")
    except (ImportError, OSError, ValueError, RuntimeError, KeyError, TypeError) as error:
        result = dict(status_claimed="error", error=f"{type(error).__name__} : {error}")
    write_json(directory / "result.json", result)


if __name__ == "__main__":
    main()

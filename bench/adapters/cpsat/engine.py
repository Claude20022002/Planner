"""Recherche CP-SAT et transmission des solutions vérifiées au processus parent."""

from math import ceil, isfinite
from time import monotonic

import ortools
from ortools.sat.python import cp_model

from bench.verifier import verify

from ..milp_model import NoCandidate, complexity, profile_instance
from ..records import gap, write_json
from .model import assignments, build


def objective_bound(value):
    """Arrondit la borne à l'entier compatible avec l'objectif C."""
    return ceil(value - 1e-6) if isfinite(value) else None


class Incumbents(cp_model.CpSolverSolutionCallback):
    """Conserve les améliorations dont la faisabilité et le coût sont vérifiés."""

    def __init__(self, instance, decisions, directory, start):
        super().__init__()
        self.instance = instance
        self.decisions = decisions
        self.directory = directory
        self.start = start
        self.result = {}

    def on_solution_callback(self):
        stamp = monotonic() - self.start
        objective = round(self.objective_value)
        if self.result and objective >= self.result["native_objective"]:
            return
        placed = assignments(self.decisions, self.value)
        solution = dict(schema_version="solution.v1", instance_hash=self.instance["instance_hash"],
                        solver="cpsat", assignments=placed)
        verified = verify(self.instance, solution)
        if not verified["feasible"] or verified["objective"] != objective:
            return
        bound = objective_bound(self.best_objective_bound)
        first = self.result.get("t_first", stamp)
        path = self.result.get("trajectory", []) + [[stamp, objective, bound]]
        self.result = dict(
            solver_version=ortools.__version__, status_claimed="feasible", assignments=placed,
            native_objective=objective, bound=bound, gap_native=gap(objective, bound),
            t_first=first, t_best=stamp, trajectory=path,
        )
        write_json(self.directory / "progress.json", self.result)


def optimize(request, directory, start, build_start):
    """Construit et résout les intervalles dans le délai supervisé."""
    instance = request["instance"]
    profile = request["profile"]
    try:
        model, decisions = build(instance, profile, request["warm_start"])
    except NoCandidate:
        write_json(directory / "stage.json", dict(t_build=monotonic() - build_start, **complexity(instance)))
        return dict(solver_version=ortools.__version__, status_claimed="infeasible")

    # La complexité publiée reste celle du MILP core pour les trois oracles.
    stats = complexity(instance)
    write_json(directory / "stage.json", dict(t_build=monotonic() - build_start, **stats))
    remaining = request["limit"] - (monotonic() - start)
    if remaining <= 0:
        return dict(solver_version=ortools.__version__, status_claimed="timeout")

    solver = cp_model.CpSolver()
    solver.parameters.num_workers = request["threads"]
    solver.parameters.random_seed = request["seed"]
    # Réserve le temps de publier l'incumbent et la borne avant l'arrêt externe.
    solver.parameters.max_time_in_seconds = max(0.001, remaining - min(1.0, remaining / 10))
    incumbent = Incumbents(profile_instance(instance, profile), decisions, directory, start)
    searched = monotonic()
    status = solver.solve(model, incumbent)
    result = dict(incumbent.result, solver_version=ortools.__version__,
                  t_search=monotonic() - searched, nodes_or_iterations=solver.num_branches)
    if status in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        value = round(solver.objective_value)
        bound = objective_bound(solver.best_objective_bound)
        moment = monotonic() - start
        result.update(
            status_claimed="optimal" if status == cp_model.OPTIMAL else "feasible",
            native_objective=value, bound=bound, gap_native=gap(value, bound),
            assignments=assignments(decisions, solver.value),
            t_first=result.get("t_first", moment), t_best=result.get("t_best", moment),
        )
    elif status == cp_model.INFEASIBLE:
        result.update(status_claimed="infeasible")
    elif status == cp_model.MODEL_INVALID:
        result.update(status_claimed="error", error=solver.response_stats())
    elif not incumbent.result:
        result.update(status_claimed="unknown", bound=objective_bound(solver.best_objective_bound))
    return result

"""Recherche CP-SAT et transmission des solutions vérifiées au processus parent."""

from math import ceil, isfinite
from time import monotonic

import ortools
from ortools.sat.python import cp_model

from bench.verifier import verify

from ..milp_model import NoCandidate, complexity, profile_instance
from ..records import gap, write_json
from .model import assignments, complete, prepare
from .witness import build_timing, place_rooms, room_domains

WITNESS_PROBE_LESSONS = 250
WITNESS_PROBE_SECONDS = 15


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
        objective = round(self.objective_value)
        if not self.result or objective < self.result["native_objective"]:
            self.publish(assignments(self.decisions, self.value), objective, objective_bound(self.best_objective_bound))

    def publish(self, placed, announced=None, bound=None):
        """Vérifie aussi le témoin issu de la recherche sans objectif."""
        stamp = monotonic() - self.start
        solution = dict(schema_version="solution.v1", instance_hash=self.instance["instance_hash"],
                        solver="cpsat", assignments=placed)
        checked = verify(self.instance, solution)
        objective = checked["objective"]
        if not checked["feasible"] or announced is not None and announced != objective:
            return None
        if self.result and objective >= self.result["native_objective"]:
            return None
        first = self.result.get("t_first", stamp)
        path = self.result.get("trajectory", []) + [[stamp, objective, bound]]
        self.result = dict(
            solver_version=ortools.__version__, status_claimed="feasible", assignments=placed,
            native_objective=objective, bound=bound, gap_native=gap(objective, bound),
            t_first=first, t_best=stamp, trajectory=path,
        )
        write_json(self.directory / "progress.json", self.result)
        return solution


def configured_solver(request, time_limit):
    solver = cp_model.CpSolver()
    solver.parameters.num_workers = request["threads"]
    solver.parameters.random_seed = request["seed"]
    solver.parameters.max_time_in_seconds = time_limit
    return solver


def search_witness(schedule, domains, incumbent, request):
    """Cherche un témoin temporel puis lui affecte des salles admissibles."""
    parameters = request["instance"]["problem"]["parametres"]
    model, timings = build_timing(schedule.decisions, domains, parameters)
    remaining = request["limit"] - (monotonic() - incumbent.start)
    budget = min(WITNESS_PROBE_SECONDS, remaining / 3)
    if budget <= 0:
        return None, 0, 0
    solver = configured_solver(request, budget)
    start = monotonic()
    status = solver.solve(model)
    elapsed = monotonic() - start
    hint = None
    if status in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        hint = incumbent.publish(place_rooms(timings, domains, solver.value))
    return hint, elapsed, solver.num_branches


def optimize(request, directory, start, build_start):
    """Construit et résout les intervalles dans le délai supervisé."""
    instance = request["instance"]
    profile = request["profile"]
    declarees = bool(instance["problem"].get("contraintesDeclarees"))
    try:
        schedule = prepare(instance, profile)
    except NoCandidate:
        stats = {} if declarees else complexity(instance)
        write_json(directory / "stage.json", dict(t_build=monotonic() - build_start, **stats))
        return dict(solver_version=ortools.__version__, status_claimed="infeasible")

    model, decisions = schedule.model, schedule.decisions
    incumbent = Incumbents(profile_instance(instance, profile), decisions, directory, start)
    hint = request["warm_start"]
    probe_time, probe_nodes = 0, 0
    if not declarees and hint is None and len(decisions) >= WITNESS_PROBE_LESSONS:
        domains = room_domains(decisions)
        if domains is not None:
            hint, probe_time, probe_nodes = search_witness(schedule, domains, incumbent, request)
    complete(schedule, hint)

    # La complexité publiée reste celle du MILP core pour les trois oracles.
    stats = {} if declarees else complexity(instance)
    write_json(directory / "stage.json", dict(t_build=monotonic() - build_start - probe_time, **stats))
    remaining = request["limit"] - (monotonic() - start)
    result = dict(incumbent.result, solver_version=ortools.__version__, t_search=probe_time, nodes_or_iterations=probe_nodes)
    if remaining <= 0:
        return result if incumbent.result else dict(result, status_claimed="timeout")

    # Réserve le temps de publier l'incumbent et la borne avant l'arrêt externe.
    budget = max(0.001, remaining - min(1.0, remaining / 10))
    solver = configured_solver(request, budget)
    searched = monotonic()
    status = solver.solve(model, incumbent)
    result = dict(incumbent.result, solver_version=ortools.__version__,
                  t_search=probe_time + monotonic() - searched, nodes_or_iterations=probe_nodes + solver.num_branches)
    if status in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        value = round(solver.objective_value)
        bound = objective_bound(solver.best_objective_bound)
        if result.get("native_objective", value) < value:
            return dict(result, bound=bound, gap_native=gap(result["native_objective"], bound))
        moment = monotonic() - start
        result.update(
            status_claimed="optimal" if status == cp_model.OPTIMAL else "feasible",
            native_objective=value, bound=bound, gap_native=gap(value, bound),
            assignments=assignments(decisions, solver.value),
            t_first=result.get("t_first", moment), t_best=result.get("t_best", moment),
        )
    elif status == cp_model.INFEASIBLE:
        if incumbent.result:
            result.update(error="Le modèle complet contredit un témoin vérifié.")
        else:
            result.update(status_claimed="infeasible")
    elif status == cp_model.MODEL_INVALID:
        result.update(status_claimed="error", error=solver.response_stats())
    else:
        bound = objective_bound(solver.best_objective_bound)
        result.update(bound=bound, gap_native=gap(result.get("native_objective"), bound))
        if not incumbent.result:
            result.update(status_claimed="unknown")
    return result

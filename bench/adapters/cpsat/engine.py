"""Transcrit les clauses linéaires entières de la matrice dans CP-SAT."""

from math import floor, isfinite
from time import monotonic

from bench.verifier import verify

from ..milp_model import profile_instance
from ..records import write_json


def optimize(matrix, request, remaining, directory, start):
    """Résout le modèle entier et sauvegarde chaque incumbent améliorant."""
    import ortools
    from ortools.sat.python import cp_model

    # Les clauses linéaires réutilisent la formulation et les vérifications des deux MILP.
    model = cp_model.CpModel()
    cols = [model.NewIntVar(0, upper, f"x{i}") for i, upper in enumerate(matrix.variables)]
    for row, lower, upper in matrix.rows:
        expr = sum(c * cols[i] for i, c in row.items())
        if lower is not None:
            model.Add(expr >= lower)
        if upper is not None:
            model.Add(expr <= upper)
    model.Minimize(matrix.offset + sum(c * cols[i] for i, c in matrix.cost.items()))
    for index, value in matrix.hint(request["warm_start"]).items():
        model.AddHint(cols[index], value)
    solver = cp_model.CpSolver()
    solver.parameters.num_workers = request["threads"]
    solver.parameters.random_seed = request["seed"]
    solver.parameters.max_time_in_seconds = max(0.001, min(remaining, request["limit"] - (monotonic() - start)))

    instance = profile_instance(request["instance"], request["profile"])

    class Incumbents(cp_model.CpSolverSolutionCallback):
        def __init__(self):
            super().__init__()
            self.result = {}

        def on_solution_callback(self):
            stamp = monotonic() - start
            objective = round(self.ObjectiveValue())
            if self.result and objective >= self.result["native_objective"]:
                return
            assignments = matrix.assignments([self.Value(variable) for variable in cols])
            solution = dict(schema_version="solution.v1", instance_hash=instance["instance_hash"],
                            solver="cpsat", assignments=assignments)
            verified = verify(instance, solution)
            if not verified["feasible"] or verified["objective"] != objective:
                return
            native = self.BestObjectiveBound()
            bound = floor(native) if isfinite(native) else None
            first = self.result.get("t_first", stamp)
            path = self.result.get("trajectory", []) + [[stamp, objective, bound]]
            self.result = dict(
                solver_version=ortools.__version__, status_claimed="feasible",
                assignments=assignments,
                native_objective=objective, bound=bound, t_first=first, t_best=stamp, trajectory=path,
            )
            write_json(directory / "progress.json", self.result)

    incumbent = Incumbents()
    searched = monotonic()
    status = solver.Solve(model, incumbent)
    result = dict(solver_version=ortools.__version__, t_search=monotonic() - searched,
                  nodes_or_iterations=solver.NumBranches(), **{
                      key: value for key, value in incumbent.result.items() if key != "solver_version"
                  })
    if status in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        value, bound = solver.ObjectiveValue(), solver.BestObjectiveBound()
        moment = monotonic() - start
        result.update(
            status_claimed="optimal" if status == cp_model.OPTIMAL else "feasible",
            native_objective=value, bound=floor(bound), gap_native=100 * abs(value - bound) / max(1, abs(value)),
            assignments=matrix.assignments([solver.Value(variable) for variable in cols]),
            t_first=result.get("t_first", moment), t_best=result.get("t_best", moment),
        )
    elif status == cp_model.INFEASIBLE:
        result.update(status_claimed="infeasible")
    elif status == cp_model.MODEL_INVALID:
        result.update(status_claimed="error", error=solver.ResponseStats())
    elif not incumbent.result:
        result.update(status_claimed="unknown")
    return result

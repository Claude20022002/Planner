"""Convertit les colonnes, lignes et la constante du MILP en modèle SCIP."""

from math import ceil, isfinite
from time import monotonic


def options(request):
    """Configure explicitement la limite de parallélisme et la graine SCIP."""
    return {
        "parallel/minnthreads": request["threads"],
        "parallel/maxnthreads": request["threads"],
        "randomization/randomseedshift": request["seed"],
        "timing/clocktype": 2,
        "limits/gap": 0.0,
        "limits/absgap": 0.0,
    }


def objective_bound(model):
    """Écarte les sentinelles SCIP et arrondit la borne de l'objectif entier."""
    value = model.getDualbound()
    if not isfinite(value) or model.isInfinity(abs(value)):
        return None
    return ceil(value - 1e-6)


def optimize(matrix, request, remaining, directory, start):
    """Résout la matrice commune et rend la preuve native disponible."""
    from pyscipopt import Model, __version__, quicksum

    model = Model("mot14")
    model.hideOutput()
    model.setParams(options(request))
    version = f"{model.getMajorVersion()}.{model.getMinorVersion()}.{model.getTechVersion()}"
    result = dict(solver_version=f"{version} (PySCIPOpt {__version__})")
    variables = [
        model.addVar(f"x{i}", vtype="B" if upper == 1 else "I", ub=upper, obj=matrix.cost.get(i, 0))
        for i, upper in enumerate(matrix.variables)
    ]
    model.addObjoffset(matrix.offset)
    for row, lower, upper in matrix.rows:
        expression = quicksum(coefficient * variables[index] for index, coefficient in row.items())
        if lower is not None and lower == upper:
            model.addCons(expression == lower)
        else:
            if lower is not None:
                model.addCons(expression >= lower)
            if upper is not None:
                model.addCons(expression <= upper)

    hint = matrix.hint(request["warm_start"])
    if hint:
        solution = model.createPartialSol()
        for index, value in hint.items():
            model.setSolVal(solution, variables[index], value)
        model.addSol(solution)

    remaining = min(remaining, request["limit"] - (monotonic() - start))
    if remaining <= 0:
        return dict(result, status_claimed="timeout")
    model.setParam("limits/time", max(0.001, remaining - min(1.0, remaining / 10)))
    search = monotonic()
    if request["threads"] == 1:
        model.optimize()
    else:
        model.solveConcurrent()
    result.update(t_search=monotonic() - search, nodes_or_iterations=model.getNNodes())
    status = model.getStatus()
    if status == "infeasible":
        return dict(result, status_claimed="infeasible")
    result["bound"] = objective_bound(model)
    best = model.getBestSol()
    if best is None:
        return dict(result, status_claimed="unknown")
    value = model.getSolObjVal(best)
    gap = model.getGap()
    timestamp = monotonic() - start
    return dict(result, status_claimed="optimal" if status == "optimal" else "feasible",
                assignments=matrix.assignments([model.getSolVal(best, v) for v in variables]),
                native_objective=value, gap_native=100 * gap if isfinite(gap) and not model.isInfinity(gap) else None,
                t_first=timestamp, t_best=timestamp)

"""Transcrit la matrice dans PuLP et qualifie la preuve CBC."""

from contextlib import chdir
from decimal import Decimal, ROUND_FLOOR
from pathlib import Path
import re
from time import monotonic


def options(request, remaining, logfile, warm):
    """Applique les paramètres à transmettre à CBC."""
    seed = request["seed"] or 2_147_483_647
    return dict(msg=False, threads=request["threads"], timeLimit=remaining, gapRel=0.0,
                gapAbs=0.0, options=[f"randomSeed {seed}", f"randomCbcSeed {seed}"],
                warmStart=warm, keepFiles=warm, logPath=str(logfile), timeMode="elapsed")


def optimize(matrix, request, remaining, directory, start):
    """Résout par CBC et n'annonce l'optimalité qu'avec preuve explicite."""
    import pulp

    model = pulp.LpProblem("mot14", pulp.LpMinimize)
    cols = [pulp.LpVariable(f"x{i}", lowBound=0, upBound=upper, cat=pulp.LpInteger)
            for i, upper in enumerate(matrix.variables)]
    model += matrix.offset + pulp.lpSum(coefficient * cols[i] for i, coefficient in matrix.cost.items())
    for row, lower, upper in matrix.rows:
        expression = pulp.lpSum(coefficient * cols[i] for i, coefficient in row.items())
        if lower is not None and upper == lower:
            model += expression == lower
        else:
            if lower is not None:
                model += expression >= lower
            if upper is not None:
                model += expression <= upper
    hint = matrix.hint(request["warm_start"])
    for index, value in hint.items():
        cols[index].setInitialValue(value)
    logfile = directory / "cbc.log"
    remaining = max(0.001, min(remaining, request["limit"] - (monotonic() - start)))
    # PuLP doit écrire le MPS, puis décoder le résultat avant l'arrêt externe.
    budget = max(0.001, remaining - min(3.0, remaining / 8))
    engine = pulp.PULP_CBC_CMD(**options(request, budget, logfile, bool(hint)))
    engine.tmpDir = str(directory)
    search = monotonic()
    with chdir(directory):
        model.solve(engine)
    log = Path(logfile).read_text(encoding="utf-8", errors="replace")
    version = re.search(r"^Version:\s*(\S+)", log, re.MULTILINE)
    nodes = re.search(r"^Enumerated nodes:\s*(\d+)", log, re.MULTILINE)
    result = dict(solver_version=version.group(1) if version else f"PuLP {pulp.__version__}",
                  t_search=monotonic() - search, nodes_or_iterations=int(nodes.group(1)) if nodes else None)
    if model.status == pulp.LpStatusInfeasible and (
        "Problem is infeasible" in log or "Problem proven infeasible" in log
        or "Linear relaxation infeasible" in log
    ):
        return dict(result, status_claimed="infeasible")
    if model.sol_status not in (pulp.LpSolutionOptimal, pulp.LpSolutionIntegerFeasible):
        return dict(result, status_claimed="unknown", bound=logged_bound(log, matrix.offset))
    optimal = model.sol_status == pulp.LpSolutionOptimal and "Optimal solution found" in log
    values = [col.value() or 0 for col in cols]
    objective = matrix.offset + sum(c * values[i] for i, c in matrix.cost.items())
    timestamp = monotonic() - start
    return dict(result, status_claimed="optimal" if optimal else "feasible",
                native_objective=objective, assignments=matrix.assignments(values),
                bound=round(objective) if optimal else logged_bound(log, matrix.offset),
                gap_native=0 if optimal else logged_gap(log),
                t_first=timestamp, t_best=timestamp)

def logged_bound(log, offset):
    """Rétablit la constante omise par PuLP et arrondit par défaut."""
    match = re.search(r"^Lower bound:\s*([-+\d.eE]+)", log, re.MULTILINE)
    if match is None:
        return None
    printed = Decimal(match.group(1))
    precision = Decimal(1).scaleb(printed.as_tuple().exponent)
    return int((printed - precision + offset).to_integral_value(rounding=ROUND_FLOOR))


def logged_gap(log):
    match = re.search(r"^Gap:\s*([-+\d.eE]+)", log, re.MULTILINE)
    return 100 * float(match.group(1)) if match else None

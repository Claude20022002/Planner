"""Transcrit les lignes creuses et récupère la preuve du solveur HiGHS."""

from math import floor, isfinite
from time import monotonic


def options(request, remaining):
    """Retourne les limites et la graine appliquées au solveur natif."""
    return dict(output_flag=False, time_limit=remaining, threads=request["threads"],
                random_seed=request["seed"], mip_rel_gap=0.0, mip_abs_gap=0.0)


def optimize(matrix, request, remaining, directory, start):
    """Charge HiGHS, résout le MILP et lit la borne du coût C."""
    import highspy
    import numpy as np

    highs = highspy.Highs()
    for option, value in options(request, remaining).items():
        if highs.setOptionValue(option, value) != highspy.HighsStatus.kOk:
            raise ValueError(f"Option HiGHS refusée : {option}.")
    model = highspy.HighsLp()
    model.num_col_ = len(matrix.variables)
    model.num_row_ = len(matrix.rows)
    model.offset_ = float(matrix.offset)
    model.col_cost_ = [float(matrix.cost.get(i, 0)) for i in range(model.num_col_)]
    model.col_lower_ = [0.0] * model.num_col_
    model.col_upper_ = list(map(float, matrix.variables))
    model.integrality_ = [highspy.HighsVarType.kInteger] * model.num_col_
    infinity = highspy.kHighsInf
    model.row_lower_ = [float(lower) if lower is not None else -infinity for _, lower, _ in matrix.rows]
    model.row_upper_ = [float(upper) if upper is not None else infinity for _, _, upper in matrix.rows]
    starts, columns, values = [0], [], []
    for row, _, _ in matrix.rows:
        for index, value in sorted(row.items()):
            columns.append(index)
            values.append(float(value))
        starts.append(len(columns))
    model.a_matrix_.format_ = highspy.MatrixFormat.kRowwise
    model.a_matrix_.start_ = starts
    model.a_matrix_.index_ = columns
    model.a_matrix_.value_ = values
    if highs.passModel(model) != highspy.HighsStatus.kOk:
        raise ValueError("HiGHS refuse la matrice.")
    hint = matrix.hint(request["warm_start"])
    if hint:
        code = highs.setSolution(len(hint), np.array(list(hint), dtype=np.int32),
                                 np.array(list(hint.values()), dtype=np.float64))
        if code == highspy.HighsStatus.kError:
            raise ValueError("HiGHS refuse la solution initiale.")
    remaining = min(remaining, request["limit"] - (monotonic() - start))
    # Laisse le temps de publier la borne avant l'arrêt externe.
    highs.setOptionValue("time_limit", max(0.001, remaining - min(1.0, remaining / 10)))
    search = monotonic()
    run_status = highs.run()
    status, info = highs.getModelStatus(), highs.getInfo()
    result = dict(solver_version=highs.version(), t_search=monotonic() - search,
                  nodes_or_iterations=max(0, info.mip_node_count))
    if status == highspy.HighsModelStatus.kInfeasible:
        return dict(result, status_claimed="infeasible")
    if run_status == highspy.HighsStatus.kError:
        return dict(result, status_claimed="error", error=highs.modelStatusToString(status))
    solution = highs.getSolution()
    bound = floor(info.mip_dual_bound) if isfinite(info.mip_dual_bound) else None
    if solution.value_valid and int(info.primal_solution_status) == 2:
        timestamp = monotonic() - start
        return dict(
            result, status_claimed="optimal" if status == highspy.HighsModelStatus.kOptimal else "feasible",
            assignments=matrix.assignments(solution.col_value), native_objective=info.objective_function_value,
            bound=bound, gap_native=100 * info.mip_gap if isfinite(info.mip_gap) else None,
            t_first=timestamp, t_best=timestamp,
        )
    return dict(result, status_claimed="unknown", bound=bound)

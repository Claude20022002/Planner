"""Rapproche les témoins complets et partiels du noyau avec le juge v1.4."""

from time import monotonic

from bench.adapters.milp_model import profile_instance
from bench.adapters.records import changed_assignments, gap, reporter_part_placee, solution_digest
from bench.verifier import InputError, verify


def scores_concordent(rapport, resultat, brut, compteurs):
    return (
        brut == [resultat["native_objective"], rapport["preferred_max"], *compteurs(rapport)]
        and (rapport["partial"] or resultat["native_objective"] == rapport["objective"])
        and resultat["inherited_violations"] == rapport["inherited_violations"]
        and resultat["overcapacity_cost"] == rapport["soft"].get("s10_overcapacity", 0)
        and resultat["missing_hours"] == rapport["medium"].get("m01_missing", 0)
        and resultat["n_unplaced"] == rapport["n_unplaced"]
    )


def rapprocher(record, resultat, instance, warm_start, brut, compteurs):
    record.update({cle: resultat[cle] for cle in (
        "solver_version", "t_search", "trajectory", "nodes_or_iterations", "error", "status_claimed",
    ) if cle in resultat})
    if "assignments" not in resultat:
        return None
    solution = dict(schema_version="solution.v1", instance_hash=instance["instance_hash"],
                    solver=record["solver"], assignments=resultat["assignments"])
    debut = monotonic()
    try:
        rapport = verify(profile_instance(instance, record["profile"]), solution)
    except InputError as erreur:
        record.update(status="error", invalid=True, error=str(erreur))
        return None
    finally:
        record["t_verify"] = monotonic() - debut
    record.update(hard_violations=rapport["hard"], medium_penalties=rapport["medium"], soft_penalties=rapport["soft"],
                  n_unplaced=rapport["n_unplaced"], inherited_violations=rapport["inherited_violations"])
    reporter_part_placee(record, rapport)
    if (rapport["status"] != resultat["status_claimed"] or not (rapport["feasible"] or rapport["partial"])
            or not scores_concordent(rapport, resultat, brut, compteurs)):
        record.update(status="error", invalid=True, error="Le décompte Java diffère du vérificateur.")
        return None
    if rapport["overcapacity"]:
        solution["overcapacity"] = rapport["overcapacity"]
    record.update(status=rapport["status"], solution_sha256=solution_digest(solution))
    if rapport["feasible"]:
        record.update(objective=rapport["objective"], t_first=resultat["t_first"], t_best=resultat["t_best"],
                      gap_unified=gap(rapport["objective"], record["best_known_bound"]))
    if warm_start is not None:
        record["assignments_changed"] = changed_assignments(solution, warm_start)
    return solution

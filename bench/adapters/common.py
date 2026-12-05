"""Surveillance et vérification indépendante des résultats des trois oracles."""

import argparse
import math
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from time import monotonic

from bench.verifier import InputError, verify

from .milp_model import profile_instance
from .pinned import REFUS_EPINGLEES, refus_epinglees
from .processes import run_process
from .records import (canonical, changed_assignments, gap, initial, read_json, reporter_part_placee,
                      solution_digest, validate_record, write_json)


def validate_options(profile, time_limit, threads, seed):
    if profile not in ("core", "full"):
        raise ValueError(f"Profil inconnu : {profile}.")
    if type(time_limit) not in (int, float) or not math.isfinite(time_limit) or time_limit <= 0:
        raise ValueError("La limite de temps doit être strictement positive.")
    if type(threads) is not int or threads < 1:
        raise ValueError("Le nombre de fils doit être un entier positif.")
    if type(seed) is not int or not 0 <= seed <= 2**31 - 1:
        raise ValueError("La graine doit être un entier de 0 à 2³¹ − 1.")


def load_if_present(path):
    return read_json(path) if path.exists() else {}


def reconcile(record, result, instance, warm_start, timed_out):
    """Établit le statut à partir du témoin, de la preuve native et du délai."""
    claimed = result.get("status_claimed")
    record.update({key: result[key] for key in (
        "solver_version", "t_search", "t_first", "t_best", "bound", "gap_native",
        "trajectory", "nodes_or_iterations", "error", "oom",
    ) if key in result})
    record["status_claimed"] = claimed
    record["status"] = "timeout" if timed_out else claimed if claimed in ("infeasible", "error", "timeout") else "unknown"
    assignments = result.get("assignments")
    if assignments is None:
        record["best_known_bound"] = record["bound"]
        record["bound_source"] = record["solver"] if record["bound"] is not None else None
        if claimed in ("optimal", "feasible"):
            record.update(status="error", invalid=True, error="Le solveur annonce une solution absente.", bound=None)
        return None
    solution = dict(schema_version="solution.v1", instance_hash=instance["instance_hash"],
                    solver=record["solver"], assignments=assignments)
    start = monotonic()
    try:
        checked = verify(profile_instance(instance, record["profile"]), solution)
    except InputError as error:
        record.update(status="error", invalid=True, error=str(error), bound=None, t_first=None, t_best=None)
        return None
    finally:
        record["t_verify"] = monotonic() - start
    record.update(hard_violations=checked["hard"], medium_penalties=checked["medium"], soft_penalties=checked["soft"])
    reporter_part_placee(record, checked)
    if checked["inherited_violations"]:
        record.update(status="error", error=REFUS_EPINGLEES, bound=None, t_first=None, t_best=None)
        return None
    if not checked["feasible"]:
        record.update(t_first=None, t_best=None)
        if claimed in ("optimal", "feasible"):
            record.update(status="error", invalid=True, error="L’affectation annoncée est infaisable.", bound=None)
        return None
    if checked["overcapacity"]:
        solution["overcapacity"] = checked["overcapacity"]
    objective = checked["objective"]
    record.update(status="feasible", objective=objective, solution_sha256=solution_digest(solution))
    if warm_start is not None:
        record["assignments_changed"] = changed_assignments(solution, warm_start)
    if record["bound"] is not None and record["bound"] > objective:
        record.update(bound=None, gap_native=None, error="Borne native supérieure à l’objectif vérifié.")
    if claimed == "optimal":
        announced = result.get("native_objective")
        if announced is not None and abs(announced - objective) <= 1e-6:
            record.update(status="optimal", bound=objective, gap_native=0)
        else:
            record.update(bound=None, gap_native=None, error="L’objectif annoncé diffère du coût vérifié.")
    record["best_known_bound"] = record["bound"]
    record["bound_source"] = record["solver"] if record["bound"] is not None else None
    record["gap_unified"] = gap(objective, record["best_known_bound"])
    return solution


def run(solver, instance, time_limit, threads, seed, profile="core", warm_start=None):
    """Lance le processus de calcul d'un adaptateur et rend son rapport."""
    validate_options(profile, time_limit, threads, seed)
    start = monotonic()
    record = initial(instance, solver, profile, seed, threads, time_limit, warm_start)
    problem = instance["problem"]
    error = None
    if solver == "cpsat" and problem.get("contraintesDeclarees"):
        from .cpsat.entree_declaree import erreur_entree

        error = erreur_entree(instance)
    elif "calendrier" in problem:
        error = "Cet adaptateur ne prend pas en charge le calendrier v1.3."
    elif problem.get("contraintesDeclarees"):
        error = "Les adaptateurs refusent les contraintes déclarées."
    elif profile == "full" and solver != "cpsat":
        error = "Ce solveur exige le profil core."
    else:
        error = refus_epinglees(instance)
    if error:
        record.update(status="error", error=error, t_total=monotonic() - start)
        validate_record(record)
        return record, None
    with TemporaryDirectory(prefix="mot14-") as directory:
        path = Path(directory)
        request = dict(solver=solver, instance=instance, profile=profile, warm_start=warm_start,
                       threads=threads, seed=seed, limit=time_limit, started_monotonic=start)
        write_json(path / "request.json", request)
        record["t_prepare"] = monotonic() - start
        deadline = start + time_limit
        command = [sys.executable, "-B", "-m", "bench.adapters.worker", directory]
        if monotonic() >= deadline:
            timed_out, code, error, metrics = True, None, "", {}
        else:
            try:
                timed_out, code, error, metrics = run_process(command, deadline, directory)
            except OSError as failure:
                timed_out, code, error, metrics = False, None, str(failure), {}
        record.update(metrics)
        stage = load_if_present(path / "stage.json")
        record.update(stage)
        result = load_if_present(path / "result.json")
        if not result and timed_out:
            result = load_if_present(path / "progress.json")
        if not result and not timed_out:
            result = dict(status_claimed="error", error=error or f"Processus terminé sans résultat (code {code}).")
        solution = reconcile(record, result, instance, warm_start, timed_out)
        record["t_total"] = monotonic() - start
    validate_record(record)
    return record, solution


def command_line(solve, argv=None):
    """Entrée CLI commune, rapport et solution sous forme JSON."""
    parser = argparse.ArgumentParser(description="Calcule une référence du banc MOT-14.")
    parser.add_argument("instance", type=Path)
    parser.add_argument("--time-limit", type=float, required=True)
    parser.add_argument("--threads", type=int, required=True)
    parser.add_argument("--seed", type=int, required=True)
    parser.add_argument("--profile", choices=("core", "full"), default="core")
    parser.add_argument("--warm-start", type=Path)
    args = parser.parse_args(argv)
    try:
        instance = read_json(args.instance)
        warm = read_json(args.warm_start) if args.warm_start else None
        record, solution = solve(instance, args.time_limit, args.threads, args.seed, args.profile, warm)
    except (OSError, ValueError, KeyError, TypeError) as error:
        print(str(error), file=sys.stderr)
        return 2
    print(canonical(dict(run_record=record, solution=solution)))
    return 0 if record["status"] in ("optimal", "feasible", "infeasible") else 1

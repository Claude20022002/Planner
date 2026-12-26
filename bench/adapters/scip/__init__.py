"""Adaptateur SCIP de la matrice MILP commune au banc."""

from ..common import run


def solve(instance, time_limit, threads, seed, profile="core", warm_start=None):
    """Calcule les bornes et un éventuel témoin avec SCIP."""
    return run("scip", instance, time_limit, threads, seed, profile, warm_start)

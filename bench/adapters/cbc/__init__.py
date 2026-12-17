"""Interface publique de l'oracle CBC."""

from ..common import run


def solve(instance, time_limit, threads, seed, profile="core", warm_start=None):
    """Calcule une solution MILP et son rapport."""
    return run("cbc", instance, time_limit, threads, seed, profile, warm_start)

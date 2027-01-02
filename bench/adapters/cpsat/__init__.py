"""Interface publique de l'oracle OR-Tools CP-SAT."""

from ..common import run


def solve(instance, time_limit, threads, seed, profile="core", warm_start=None):
    """Calcule une solution et son rapport pour core ou full."""
    return run("cpsat", instance, time_limit, threads, seed, profile, warm_start)

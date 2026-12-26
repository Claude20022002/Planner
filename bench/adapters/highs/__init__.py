"""Interface publique de l'oracle HiGHS."""

from ..common import run
from ..milp_model import complexity


def solve(instance, time_limit, threads, seed, profile="core", warm_start=None):
    """Calcule une solution MILP et son rapport."""
    return run("highs", instance, time_limit, threads, seed, profile, warm_start)


__all__ = ["complexity", "solve"]

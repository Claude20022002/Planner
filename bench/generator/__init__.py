"""API du générateur et des transformations synthétiques."""

from random import Random

from .instance import assemble
from .margins import apply_margin
from .planting import Planting, add_noise, resources
from .private_higher_ed import generer_prive
from .specs import GenerationError, latin_hypercube, normalize
from .transforms import permute, perturb, relabel, restore_solution
from .variants import make_infeasible


def generate(spec, *, seed=None):
    """Construit une instance et, pour un scénario faisable, son témoin."""
    if isinstance(spec, dict) and spec.get("scenario") == "private_higher_ed":
        return generer_prive(spec, seed)
    config = normalize(spec)
    if seed is not None:
        config = normalize(dict(config, seed=seed))
    rng = Random(config["seed"])
    problem = resources(config, rng)
    planting = Planting(config, problem, rng)
    try:
        assignments = planting.run()
    except GenerationError:
        if config["n_campus"] == 1:
            raise
        # Les CM occupent ensemble les feuilles d'une promotion et réduisent
        # la fragmentation des créneaux entre campus à forte tension.
        rng = Random(config["seed"])
        problem = resources(config, rng)
        planting = Planting(config, problem, rng)
        assignments = planting.run(prefer_cm=True)
    add_noise(problem, assignments, planting.teacher_uses, config, rng)
    rng.shuffle(problem["lecons"])
    rng.shuffle(problem["voeux"])
    variant = config["variant"]
    apply_margin(problem, assignments, config.get("margin"), variant)
    if variant and variant != "margin_only":
        proof = make_infeasible(problem, variant)
        return assemble(problem, config, expected="infeasible", proof=proof)
    return assemble(problem, config, assignments, expected="feasible")


__all__ = ["GenerationError", "generate", "latin_hypercube", "permute", "perturb",
           "relabel", "restore_solution"]
